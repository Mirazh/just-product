"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AVAILABILITY,
  CATEGORIES,
  CONTACT_METHODS,
  CURRENCIES,
  MIN_IMAGES,
  TONES,
} from "@/lib/constants";
import { productSchema, type ProductInput } from "@/lib/validations/product";
import { generateCopyAction } from "@/server/actions/generate";
import {
  createProduct,
  updateProduct,
  type SaveProductInput,
} from "@/server/actions/products";
import type { AiCopy } from "@/types/product";
import { AiPreview } from "./ai-preview";
import { FormSelect } from "./form-select";
import { ImageUploader } from "./image-uploader";

type Props = {
  mode: "create" | "edit";
  userId: string;
  productId?: string;
  initialValues: ProductInput;
  initialImages?: string[];
  initialAiCopy?: AiCopy | null;
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-destructive">{message}</p>;
}

export function ProductForm({
  mode,
  userId,
  productId,
  initialValues,
  initialImages = [],
  initialAiCopy = null,
}: Props) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: initialValues,
  });

  const [images, setImages] = useState<string[]>(initialImages);
  const [aiCopy, setAiCopy] = useState<AiCopy | null>(initialAiCopy);
  const [generating, setGenerating] = useState(false);
  const [saving, startSaving] = useTransition();

  const contactMethod = useWatch({ control, name: "contactMethod" });
  const contactPlaceholder =
    CONTACT_METHODS.find((c) => c.value === contactMethod)?.placeholder ?? "";

  async function onGenerate() {
    setGenerating(true);
    try {
      const res = await generateCopyAction(getValues());
      if ("error" in res) {
        toast.error(res.error);
        return;
      }
      setAiCopy(res.copy);
      if (res.copy.title) {
        setValue("title", res.copy.title, { shouldValidate: true });
      }
      const messages = {
        ai: "Текст сгенерирован",
        codex: "Текст сгенерирован через Codex",
        fallback: "Текст собран по шаблону",
      };
      if (res.fallbackReason) {
        toast.warning(messages[res.source], { description: res.fallbackReason });
      } else {
        toast.success(messages[res.source]);
      }
    } catch {
      toast.error("Не удалось сгенерировать текст. Попробуйте ещё раз.");
    } finally {
      setGenerating(false);
    }
  }

  const onSubmit = handleSubmit((values) => {
    if (images.length < MIN_IMAGES) {
      toast.error(`Добавьте минимум ${MIN_IMAGES} фото`);
      return;
    }

    startSaving(async () => {
      const payload: SaveProductInput = { fields: values, images, aiCopy };
      const res =
        mode === "create"
          ? await createProduct(payload)
          : await updateProduct(productId!, payload);

      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success(
        mode === "create" ? "Страница опубликована" : "Изменения сохранены",
      );
      router.push("/dashboard");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-9">
      {/* Photos */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Фотографии</h2>
          <p className="text-sm text-stone-500">Минимум одно фото товара.</p>
        </div>
        <ImageUploader userId={userId} value={images} onChange={setImages} />
      </section>

      {/* Basics */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Основное</h2>

        <div className="space-y-1.5">
          <Label htmlFor="title">Название товара</Label>
          <Input
            id="title"
            placeholder="Часы «Тёплый океан»"
            className="h-11"
            {...register("title")}
          />
          <FieldError message={errors.title?.message} />
        </div>

        <div className="grid grid-cols-[1fr_8rem] gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="price">Цена</Label>
            <Input
              id="price"
              placeholder="120"
              className="h-11"
              {...register("price")}
            />
            <FieldError message={errors.price?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="currency">Валюта</Label>
            <Controller
              control={control}
              name="currency"
              render={({ field }) => (
                <FormSelect
                  id="currency"
                  value={field.value}
                  onChange={field.onChange}
                  options={CURRENCIES}
                />
              )}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category">Категория</Label>
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <FormSelect
                id="category"
                value={field.value}
                onChange={field.onChange}
                options={CATEGORIES}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rawDescription">Короткое описание</Label>
          <Textarea
            id="rawDescription"
            rows={3}
            placeholder="Пара слов о товаре — AI поможет сделать текст красивым."
            {...register("rawDescription")}
          />
          <FieldError message={errors.rawDescription?.message} />
        </div>
      </section>

      {/* Details */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Детали</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="materials">Материалы</Label>
            <Input
              id="materials"
              placeholder="Эпоксидная смола, дерево"
              className="h-11"
              {...register("materials")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="size">Размер</Label>
            <Input
              id="size"
              placeholder="40 см"
              className="h-11"
              {...register("size")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="availability">Наличие</Label>
            <Controller
              control={control}
              name="availability"
              render={({ field }) => (
                <FormSelect
                  id="availability"
                  value={field.value}
                  onChange={field.onChange}
                  options={AVAILABILITY}
                />
              )}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="productionTime">Срок изготовления</Label>
            <Input
              id="productionTime"
              placeholder="7–10 дней"
              className="h-11"
              {...register("productionTime")}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="deliveryDetails">Доставка</Label>
          <Textarea
            id="deliveryDetails"
            rows={2}
            placeholder="Отправка по миру, аккуратная упаковка"
            {...register("deliveryDetails")}
          />
        </div>
      </section>

      {/* Contact */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Магазин и контакт</h2>

        <div className="space-y-1.5">
          <Label htmlFor="shopName">Название магазина</Label>
          <Input
            id="shopName"
            placeholder="Resin Time Studio"
            className="h-11"
            {...register("shopName")}
          />
          <FieldError message={errors.shopName?.message} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="contactMethod">Способ связи</Label>
            <Controller
              control={control}
              name="contactMethod"
              render={({ field }) => (
                <FormSelect
                  id="contactMethod"
                  value={field.value}
                  onChange={field.onChange}
                  options={CONTACT_METHODS}
                />
              )}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contactUrl">Контакт</Label>
            <Input
              id="contactUrl"
              placeholder={contactPlaceholder}
              className="h-11"
              {...register("contactUrl")}
            />
            <FieldError message={errors.contactUrl?.message} />
          </div>
        </div>
      </section>

      {/* Tone + AI */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Текст страницы</h2>

        <div className="space-y-1.5">
          <Label htmlFor="tone">Тон текста</Label>
          <Controller
            control={control}
            name="tone"
            render={({ field }) => (
              <FormSelect
                id="tone"
                value={field.value}
                onChange={field.onChange}
                options={TONES}
              />
            )}
          />
        </div>

        <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-stone-600">
              AI напишет описание, преимущества, «кому подойдёт» и FAQ на основе
              введённых данных.
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={onGenerate}
              disabled={generating}
              className="h-10 shrink-0 gap-1.5"
            >
              {generating ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              Сгенерировать текст
            </Button>
          </div>
          {aiCopy && (
            <div className="mt-4">
              <AiPreview copy={aiCopy} />
            </div>
          )}
        </div>
      </section>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3 border-t border-stone-200 pt-6">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/dashboard")}
          className="h-11"
        >
          Отмена
        </Button>
        <Button
          type="submit"
          disabled={saving}
          className="h-11 gap-1.5 rounded-xl px-6 text-base"
        >
          {saving && <Loader2 className="size-4 animate-spin" />}
          {mode === "create" ? "Опубликовать" : "Сохранить"}
        </Button>
      </div>
    </form>
  );
}
