import { createClient } from '@/lib/supabase/server'
import { addGalleryImage, deleteGalleryImage } from '@/app/actions/admin'
import { Empty, Field, PageTitle, Panel } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { GALLERY_LABELS } from '@/lib/salon'

export default async function GalleryAdmin() {
  const supabase = await createClient()
  const { data } = await supabase.from('gallery').select('id, title, category, image_url').order('created_at', { ascending: false })

  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Gallery" description="Upload photos of your best work. JPG, PNG or WebP up to 5 MB." />
      <Panel>
        <form action={addGalleryImage} className="grid gap-3 md:grid-cols-[1fr_200px_1fr_auto] md:items-end">
          <Field label="Image"><input name="file" type="file" accept="image/jpeg,image/png,image/webp" required className="field py-2" /></Field>
          <Field label="Category">
            <select name="category" className="field h-10">
              {Object.entries(GALLERY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Caption"><input name="title" className="field h-10" placeholder="e.g. Waist-length knotless braids" /></Field>
          <Button type="submit" className="rounded-full">Upload</Button>
        </form>
      </Panel>
      {!data?.length ? (
        <Empty>No gallery images yet. The website shows sample photos until you upload your own.</Empty>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {data.map((g) => (
            <figure key={g.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.image_url} alt={g.title || 'Gallery image'} className="aspect-square w-full object-cover" />
              <figcaption className="flex items-center justify-between gap-2 p-3 text-sm">
                <span className="truncate">{g.title || GALLERY_LABELS[g.category]}</span>
                <form action={deleteGalleryImage}>
                  <input type="hidden" name="id" value={g.id} />
                  <Button type="submit" variant="ghost" size="sm" className="text-destructive">Delete</Button>
                </form>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  )
}
