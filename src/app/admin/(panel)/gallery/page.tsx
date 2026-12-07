import Image from "next/image";
import { connectDB, hasDb } from "@/lib/db";
import { StoredUploadModel } from "@/models/StoredUpload";
import { isUploadReferenced } from "@/services/uploads";
import { Badge, NoDb, PageTitle } from "@/components/admin/ui";
import { GalleryUploader } from "@/components/admin/GalleryUploader";
import { deleteUploadAction } from "../../actions";
export const metadata = { title: "Media & Gallery" };

export default async function Gallery() {
  if (!hasDb()) return <NoDb />;
  await connectDB();
  const files = await StoredUploadModel.find().sort({ createdAt: -1 }).limit(200).select("folder filename size mimeType createdAt").lean<{ _id: string; folder: string; filename: string; size: number }[]>();
  const withRefs = await Promise.all(files.map(async (f) => ({ ...f, url: `/api/uploads/${f.folder}/${f.filename}`, used: await isUploadReferenced(`/api/uploads/${f.folder}/${f.filename}`) })));
  return (
    <>
      <PageTitle title="Media & Gallery" sub="Images are stored in MongoDB and persist across deployments. In-use images cannot be deleted." />
      <GalleryUploader />
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-6">
        {withRefs.map((f) => (
          <li key={f._id} className="bg-white p-2">
            <div className="relative aspect-square bg-warm"><Image src={f.url} alt="" fill sizes="200px" className="object-cover" /></div>
            <input readOnly value={f.url} aria-label="Image URL" className="mt-2 w-full truncate border border-line px-1 text-[10px]" />
            <div className="mt-2 flex items-center justify-between text-[10px]">
              <span>{(f.size / 1024).toFixed(0)} KB · {f.folder}</span>
              {f.used ? <Badge>In use</Badge> : <form action={deleteUploadAction}><input type="hidden" name="folder" value={f.folder} /><input type="hidden" name="filename" value={f.filename} /><button className="text-burgundy underline">Delete</button></form>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
