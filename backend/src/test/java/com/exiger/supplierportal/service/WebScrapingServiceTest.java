package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.scraper.ExtractedLink;
import com.exiger.supplierportal.dto.scraper.ScrapedPageWithDetails;
import com.exiger.supplierportal.dto.scraper.WebsiteScrapeResult;
import com.exiger.supplierportal.exception.WebScrapingException;
import com.exiger.supplierportal.repository.ScrapedPageRepository;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WebScrapingServiceTest {

    @Mock
    private ScrapedPageRepository scrapedPageRepository;

    @Spy
    @InjectMocks
    private WebScrapingService webScrapingService;

    @Test
    void scrapeWebsiteAndSave_WhenRepositoryRejectsLongContent_ShouldThrowHelpfulException() {
        WebsiteScrapeResult scrapeResult = WebsiteScrapeResult.builder()
            .totalPagesVisited(1)
            .pages(List.of(ScrapedPageWithDetails.builder()
                .pageUrl("https://example.com/very/long/page")
                .title("Example")
                .metaDescription("Example meta description")
                .contentSnippet("Snippet")
                .contentFull("Full content")
                .h1Headings(List.of("Heading"))
                .h2Headings(List.of("Subheading"))
                .links(List.of(ExtractedLink.builder()
                    .url("https://example.com/child")
                    .text("Child link")
                    .sameHost(true)
                    .build()))
                .build()))
            .build();

        doReturn(scrapeResult).when(webScrapingService).scrapeWebsite(anyString(), anyInt());
        when(scrapedPageRepository.save(any()))
            .thenThrow(new DataIntegrityViolationException("value too long for type character varying(2048)"));

        assertThatThrownBy(() -> webScrapingService.scrapeWebsiteAndSave("https://example.com", 1))
            .isInstanceOf(WebScrapingException.class)
            .hasMessageContaining("Failed to save scraped page for URL: https://example.com/very/long/page")
            .hasMessageContaining("outdated column sizes");

        verify(scrapedPageRepository).save(any());
    }

    @Test
    void scrapeWebsite_WhenStartPageFetchFails_ShouldThrowFailure() {
        doThrow(new WebScrapingException("Failed to fetch URL: https://example.com"))
            .when(webScrapingService).fetchHtml("https://example.com");

        assertThatThrownBy(() -> webScrapingService.scrapeWebsite("https://example.com", 1))
            .isInstanceOf(WebScrapingException.class)
            .hasMessageContaining("Failed to fetch URL: https://example.com");
    }

    @Test
    void scrapeWebsite_WhenAtLeastOnePageSucceeds_ShouldReturnPages() {
        Document doc = Jsoup.parse("""
            <html>
              <head><title>Example</title></head>
              <body><main>Hello world</main></body>
            </html>
            """, "https://example.com");

        doReturn(doc).when(webScrapingService).fetchHtml("https://example.com");

        WebsiteScrapeResult result = webScrapingService.scrapeWebsite("https://example.com", 1);

        org.assertj.core.api.Assertions.assertThat(result.getTotalPagesVisited()).isEqualTo(1);
    }

    @Test
    void toWwwVariant_WhenBareRootDomain_AddsWww() {
        assertThat(WebScrapingService.toWwwVariant("https://example.com")).isEqualTo("https://www.example.com");
    }

    @Test
    void toWwwVariant_WhenAlreadyWwwOrPathPresent_DoesNotRewrite() {
        assertThat(WebScrapingService.toWwwVariant("https://www.example.com")).isNull();
        assertThat(WebScrapingService.toWwwVariant("https://example.com/about")).isNull();
    }

    @Test
    void sameSiteHost_TreatsBareAndWwwAsEquivalent() {
        assertThat(WebScrapingService.sameSiteHost("example.com", "www.example.com")).isTrue();
        assertThat(WebScrapingService.sameSiteHost("www.example.com", "example.com")).isTrue();
        assertThat(WebScrapingService.sameSiteHost("example.com", "api.example.com")).isFalse();
    }
}
