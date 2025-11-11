package com.exiger.supplierportal.security.annotation;

import org.springframework.security.access.prepost.PreAuthorize;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Requires user to have ADMIN role for the relationship
 * Use on methods with a parameter containing "clientSupplierId" field
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@PreAuthorize("@accessEvaluator.isAdmin(#request.clientSupplierId)")
public @interface RequireAdmin {
}