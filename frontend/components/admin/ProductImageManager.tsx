"use client";

export interface ProductImageItem {
  id?: string;
  url: string;
  name?: string;
  isMain?: boolean;
  is_main?: boolean;
  order?: number;
}

export function ProductImageManager({
  images,
  onChange,
}: {
  images: ProductImageItem[];
  onChange: (images: ProductImageItem[]) => void;
}) {
  return (
    <div className="rounded-lg border border-border p-4">
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={(event) =>
          onChange(
            Array.from(event.target.files ?? []).map((file, index) => ({
              id: `${file.name}-${index}`,
              url: file.name,
              name: file.name,
              isMain: index === 0,
            })),
          )
        }
      />
      {images.length > 0 && <p className="mt-2 text-sm">{images.length} selected image(s)</p>}
    </div>
  );
}
