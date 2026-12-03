import { useState, type CSSProperties } from 'react';
import { blogPosts } from '../lib/data';
import { Page, PillLink, Reveal, Section, TagFilter, ease } from '../components/ui';

const allTags = Array.from(new Set(blogPosts.flatMap((p) => p.tags)));
type Post = (typeof blogPosts)[number];

const glow = ['15%', '85%', '50%'];

// Some dates in the data aren't zero-padded ("2026-06-1"), so build the date from its parts instead of parsing the string
const formatDate = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

// The post's cover when there is one (the `image` field, or /resources/images/blog/<slug>.png); the gradient is the fallback
function Cover({ post, i }: { post: Post; i: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="project-art relative aspect-[16/10] overflow-hidden" style={{ '--x': glow[i % 3] } as CSSProperties}>
      {!failed && (
        <img
          src={post.image ?? `/resources/images/blog/${post.slug}.png`}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${ease} group-hover:scale-105`}
        />
      )}
    </div>
  );
}

export default function Blog() {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const filtered = activeTag ? blogPosts.filter((p) => p.tags.includes(activeTag)) : blogPosts;

  return (
    <Page
      intro="Technical writing"
      title="Blog"
      after={<TagFilter tags={allTags} active={activeTag} onChange={setActiveTag} />}
    >
      {/* Two columns: a big cover with the text panel overlapping its bottom-left corner */}
      <div className="grid md:grid-cols-2 gap-x-8 gap-y-14 pb-10 md:pb-14">
        {filtered.map((post, i) => (
          <Reveal key={post.slug} delayMs={(i % 2) * 120}>
            <a href={post.link} target="_blank" rel="noreferrer" className="group block">
              <Cover post={post} i={i} />
              <div className="relative -mt-14 w-[88%] md:w-[76%] bg-canvas p-5 md:p-6">
                <p className="flex items-center gap-2 text-xs text-green-forest">
                  <span className="h-px w-3 bg-green-forest" />
                  {post.tags[0]}
                </p>
                <h3 className={`mt-3 text-xl md:text-2xl font-semibold tracking-tight leading-snug transition-colors duration-500 ${ease} group-hover:text-green-forest`}>
                  {post.title}
                </h3>
                <p className="mt-3 text-xs text-muted">
                  {formatDate(post.date)} <span className="mx-1">•</span> {post.readTime}
                </p>
              </div>
            </a>
          </Reveal>
        ))}
      </div>

      <Section label="Follow">
        <Reveal>
          <h3 className="text-2xl md:text-4xl font-semibold tracking-tight">More writing on the way</h3>
          <p className="mt-3 max-w-xl text-ink/60 leading-relaxed">
            I write about building full-stack applications and backend architecture.
          </p>
          <div className="mt-8">
            <PillLink href="https://discovertech.hashnode.dev/" variant="outline">Follow on Hashnode</PillLink>
          </div>
        </Reveal>
      </Section>
    </Page>
  );
}
