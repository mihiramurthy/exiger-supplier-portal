import { useTheme } from "@/contexts/themeProvider";

type ExigerLogoProps = {
    width?: number;
    height?: number;
};

//renders the Exiger logo (swaps between dark and light mode)
//FOR OTHER USE: if you want to change the size of the logo, pass as params width and height
//default is 40x40
export default function ExigerLogo({ width = 40, height = 40 }: ExigerLogoProps) {
    const { theme } = useTheme();

    const isDark =
        theme === "dark" ||
        (theme === "system" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches);

    const src = isDark ? "/dark_mode_logo.svg" : "/light_mode_logo.svg";

    return <img src={src} alt="Exiger" width={width} height={height} />;
}
