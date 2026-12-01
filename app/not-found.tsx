import Link from "next/link";
export default function NotFound() {
  return (
    <article>
      <h1>Not found</h1>
      <p><Link href="/">Back to the skill map</Link></p>
    </article>
  );
}
