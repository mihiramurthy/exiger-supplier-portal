"use client";

import React from "react";
import { z, ZodObject, ZodString, ZodNumber } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Spinner } from "../ui/spinner";
import { cn } from "@/lib/utils";

type FieldProps = React.ComponentProps<typeof Field>;

type Props<T extends ZodObject<any>> = {
  validationSchema: T;
  formSubmit: (data: z.infer<T> & Record<string, any>) => Promise<void> | void;
  buttonText?: string;
  formTitle?: string;
  formDescription?: string;
  className?: string;
  extraFields?: React.ReactNode[];
  extraValues?: Record<string, any>;
  onSuccess?: () => void;
  onBack?: () => void;
  defaultValues?: Partial<z.infer<T>>;
} & React.ComponentProps<"div">;

export default function ZodForm<T extends ZodObject<any>>({
  validationSchema,
  formSubmit,
  buttonText = "Continue",
  formTitle = "",
  formDescription = "",
  className,
  extraValues = {},
  extraFields,
  onSuccess,
  onBack,
  defaultValues,
  ...props
}: Props<T>) {
  const shape = validationSchema.shape;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(validationSchema),
    defaultValues: defaultValues as any,
  });

  const [isLoading, setIsLoading] = useState(false);

  const getInputType = (field: z.ZodType<any>): string => {
    if (field instanceof ZodNumber) return "number";
    if (field instanceof ZodString) {
      const checks = (field as any)._def.checks || [];
      if (checks.some((c: any) => c.kind === "email")) return "email";
    }
    return "text";
  };

  const formatFieldName = (key: string): string => {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  const handleFormSubmit = async (data: z.infer<T>) => {
    setIsLoading(true);
    try {
      const normalize = (obj: Record<string, any>) => {
        const out: Record<string, any> = {};
        Object.entries(obj || {}).forEach(([k, v]) => {
          if (typeof v === "string") {
            out[k] = v.trim() === "" ? null : v;
          } else {
            out[k] = v;
          }
        });
        return out;
      };

      const payload = { ...normalize(data as any), ...(normalize(extraValues || {}) as any) };
      await formSubmit(payload as any);
      // Call onSuccess after form submit completes successfully
      onSuccess?.();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className={cn("flex flex-col gap-2", className)} {...props}>
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-xl">{formTitle}</CardTitle>
        {formDescription && <CardDescription>{formDescription}</CardDescription>}
      </CardHeader>
      <CardContent>
        <form autoComplete="off" onSubmit={handleSubmit(handleFormSubmit)}>
          <FieldGroup>
            {Object.entries(shape).map(([key, field]) => {
              const inputType = getInputType(field as z.ZodType<any>);
              return (
                <Field key={key}>
                  <FieldLabel htmlFor={key}>{formatFieldName(key)}</FieldLabel>
                  <Input id={key} type={inputType} {...register(key as any)} />
                  {errors[key] && (
                    <FieldDescription className="text-red-500">
                      {(errors[key]?.message as string) || "Invalid input"}
                    </FieldDescription>
                  )}
                </Field>
              );
            })}

            {extraFields && extraFields.map((e, index) => <div key={index}>{e}</div>)}
            <Field>
              <div className={onBack ? "flex gap-2" : ""}>
                {onBack && (
                  <Button type="button" variant="outline" onClick={onBack} className="flex-1">
                    Back
                  </Button>
                )}
                <Button type="submit" disabled={isLoading} className={onBack ? "flex-1" : "w-full"}>
                  {isLoading ? <Spinner /> : buttonText}
                </Button>
              </div>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
