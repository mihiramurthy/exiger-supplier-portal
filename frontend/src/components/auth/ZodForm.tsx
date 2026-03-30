"use client";

import React from "react";
import { z, ZodNumber, ZodString } from "zod";
import { Path, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Spinner } from "../ui/spinner";
import { cn } from "@/lib/utils";

type Props<TShape extends z.ZodRawShape> = {
  validationSchema: z.ZodObject<TShape>;
  formSubmit: (data: z.infer<z.ZodObject<TShape>>) => Promise<void> | void;
  buttonText?: string;
  formTitle?: string;
  formDescription?: string;
  className?: string;
} & React.ComponentProps<"div">;

export default function ZodForm<TShape extends z.ZodRawShape>({
  validationSchema,
  formSubmit,
  buttonText = "Continue",
  formTitle = "",
  formDescription = "",
  className,
  ...props
}: Props<TShape>) {
  type Schema = z.ZodObject<TShape>;
  type FormInputValues = z.input<Schema>;
  type FormOutputValues = z.output<Schema>;
  const shape = validationSchema.shape;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInputValues, unknown, FormOutputValues>({
    resolver: zodResolver(validationSchema),
  });

  const [isLoading, setIsLoading] = useState(false);

  const getInputType = (fieldName: string, field: unknown): string => {
    if (field instanceof ZodNumber) return "number";
    if (field instanceof ZodString && fieldName.toLowerCase().includes("email")) {
      return "email";
    }
    return "text";
  };

  const formatFieldName = (key: string): string => {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  const handleFormSubmit = async (data: FormOutputValues) => {
    setIsLoading(true);
    try {
      await formSubmit(data);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{formTitle}</CardTitle>
          {formDescription && <CardDescription>{formDescription}</CardDescription>}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <FieldGroup>
              {Object.entries(shape).map(([key, field]) => {
                const fieldName = key as Path<FormInputValues>;
                const fieldError = errors[key as keyof typeof errors];
                const inputType = getInputType(key, field);
                return (
                  <Field key={key}>
                    <FieldLabel htmlFor={key}>{formatFieldName(key)}</FieldLabel>
                    <Input id={key} type={inputType} {...register(fieldName)} />
                    {fieldError && (
                      <FieldDescription className="text-red-500">
                        {String(fieldError.message ?? "Invalid input")}
                      </FieldDescription>
                    )}
                  </Field>
                );
              })}

              <Field>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? <Spinner /> : buttonText}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
