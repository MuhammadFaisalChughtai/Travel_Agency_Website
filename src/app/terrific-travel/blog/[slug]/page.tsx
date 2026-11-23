import { permanentRedirect } from "next/navigation";

export default function BlogSlugPage({ params }: { params: { slug: string } }) {
  permanentRedirect(`/v/${params.slug}`);
}
