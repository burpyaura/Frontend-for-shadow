import Link from "next/link";
import { CategoryIcon, CATEGORY_LABELS, type CategoryName } from "@/components/category-icons";

const LINKS: Record<CategoryName, string> = {
  anime: "/anime",
  bollywood: "/movies?language=hi",
  hollywood: "/movies",
  action: "/movies?genre=28",
};

export function CategoryCards() {
  return (
    <div className="cat-grid">
      {(Object.keys(CATEGORY_LABELS) as CategoryName[]).map((name) => (
        <Link key={name} href={LINKS[name]} className={`cat-card${name === "anime" ? " cat-card--anime" : ""}`}>
          <span className="cat-icon">
            <CategoryIcon name={name} />
          </span>
          <span className="cat-label">
            {CATEGORY_LABELS[name][0]}
            <br />
            {CATEGORY_LABELS[name][1]}
          </span>
        </Link>
      ))}
    </div>
  );
}
