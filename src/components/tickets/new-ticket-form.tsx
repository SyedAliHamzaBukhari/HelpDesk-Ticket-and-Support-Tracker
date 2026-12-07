"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PRIORITIES, PRIORITY_LABELS, type Priority } from "@/lib/domain";

const newTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Give the ticket a short, specific title.")
    .max(120, "Keep the title under 120 characters."),
  description: z
    .string()
    .trim()
    .min(20, "Describe what happened, what you expected and how to reproduce it.")
    .max(4000, "Keep the description under 4000 characters."),
  priority: z.enum(PRIORITIES),
});

type NewTicketValues = z.infer<typeof newTicketSchema>;

/**
 * Module 1 scope: the form validates but does not submit anywhere yet. Module 2
 * replaces `onSubmit` with a Server Action that writes through Prisma.
 */
export function NewTicketForm() {
  const form = useForm<NewTicketValues>({
    resolver: zodResolver(newTicketSchema),
    defaultValues: { title: "", description: "", priority: "medium" },
  });

  const priority = useWatch({ control: form.control, name: "priority" });

  function onSubmit() {
    toast.info("Ticket creation is wired up in Module 2.", {
      description: "This form validates locally but does not write to the database yet.",
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Field data-invalid={Boolean(form.formState.errors.title)}>
          <FieldLabel htmlFor="title">Subject</FieldLabel>
          <Input
            id="title"
            placeholder="Short summary of the problem"
            aria-invalid={Boolean(form.formState.errors.title)}
            {...form.register("title")}
          />
          <FieldError errors={[form.formState.errors.title]} />
        </Field>

        <Field data-invalid={Boolean(form.formState.errors.description)}>
          <FieldLabel htmlFor="description">Description</FieldLabel>
          <Textarea
            id="description"
            rows={8}
            placeholder="What happened? What did you expect? Any steps to reproduce?"
            aria-invalid={Boolean(form.formState.errors.description)}
            {...form.register("description")}
          />
          <FieldDescription>Include the exact error message if there is one.</FieldDescription>
          <FieldError errors={[form.formState.errors.description]} />
        </Field>

        <Field data-invalid={Boolean(form.formState.errors.priority)}>
          <FieldLabel htmlFor="priority">Priority</FieldLabel>
          <Select
            value={priority}
            onValueChange={(value) => form.setValue("priority", value as Priority, { shouldValidate: true })}
          >
            <SelectTrigger id="priority" className="w-full">
              <SelectValue placeholder="Select a priority">{PRIORITY_LABELS[priority]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {PRIORITIES.map((priority) => (
                <SelectItem key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={[form.formState.errors.priority]} />
        </Field>

        <Button type="submit" className="w-fit">
          Create ticket
        </Button>
      </FieldGroup>
    </form>
  );
}
