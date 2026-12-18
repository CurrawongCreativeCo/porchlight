import { property } from "@/content/property";

export default function Home() {
  return (
    <main className="wrap band">
      <h2>
        {property.intro.title[0]}
        <em>{property.intro.title[1]}</em>
        {property.intro.title[2]}
      </h2>
      <p className="lead">{property.intro.lead}</p>
    </main>
  );
}
