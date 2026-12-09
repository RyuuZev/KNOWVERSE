import Link from "next/link";
import { getLang, translator } from "@/lib/lang";
import { getTags, getQuoteTagIds } from "@/lib/queries";
import { Icon } from "@/lib/icons";
import { TagForm } from "@/components/TagForm";
import { ConfirmButton } from "@/components/ConfirmButton";
import { deleteTag } from "./actions";

export default async function TagsPage() {
  const lang = await getLang();
  const t = translator(lang);
  const [tags, links] = await Promise.all([getTags(), getQuoteTagIds()]);

  const counts = new Map<string, number>();
  for (const link of links) counts.set(link.tag_id, (counts.get(link.tag_id) ?? 0) + 1);
  const max = Math.max(1, ...tags.map((tag) => counts.get(tag.id) ?? 0));

  return (
    <>
      <div className="section-head">
        <div>
          <h2>{t("tags.count", { n: tags.length })}</h2>
          <div className="sub">{t("tags.sub")}</div>
        </div>
      </div>

      <TagForm
        labels={{ placeholder: t("tags.placeholder"), create: t("tags.create"), exists: t("tags.exists") }}
      />

      <div className="tag-grid">
        {tags.map((tag) => {
          const c = counts.get(tag.id) ?? 0;
          return (
            <div key={tag.id} className="tag-card">
              <Link className="tag-card-main" href={`/quotes?tag=${encodeURIComponent(tag.name)}`}>
                <div className="tag-name">
                  <span className="hash">#</span>
                  {tag.name}
                </div>
                <div className="tag-count">
                  {c} {c === 1 ? t("common.quote") : t("common.quotes")}
                </div>
                <div className="tag-bar">
                  <span style={{ width: `${Math.round((c / max) * 100)}%` }} />
                </div>
              </Link>
              <form action={deleteTag}>
                <input type="hidden" name="id" value={tag.id} />
                <ConfirmButton
                  className="icon-btn"
                  message={t("tags.deleteConfirm")}
                  title={t("common.delete")}
                >
                  <Icon name="trash" />
                </ConfirmButton>
              </form>
            </div>
          );
        })}
      </div>
    </>
  );
}
