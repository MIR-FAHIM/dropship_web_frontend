import { useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  ChevronRight, FolderTree, FolderOpen, Folder, Plus, Pencil, Trash2, Loader2,
  Package, Layers, GitBranch, Star, ChevronsDownUp, ChevronsUpDown,
} from "lucide-react";
import { useListCategoriesWithChildrenQuery } from "../../../redux/features/category";
import { imgBaseUrl } from "../../../../config";

// Colour per depth so it is easy to see which level a row is on.
const LEVEL_STYLES = [
  { bar: "bg-red-500", chip: "bg-red-50 text-red-700 border-red-200", label: "মূল" },
  { bar: "bg-blue-500", chip: "bg-blue-50 text-blue-700 border-blue-200", label: "সাব" },
  { bar: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "সাব-সাব" },
  { bar: "bg-purple-500", chip: "bg-purple-50 text-purple-700 border-purple-200", label: "গভীর" },
];
const levelStyle = (depth) => LEVEL_STYLES[Math.min(depth, LEVEL_STYLES.length - 1)];

/** Keeps matching categories and the parents leading to them. */
const filterTree = (nodes, term) => {
  if (!term) return nodes;
  return nodes.reduce((acc, node) => {
    const kids = filterTree(node.children || [], term);
    if (node.name?.toLowerCase().includes(term) || kids.length) {
      acc.push({ ...node, children: kids });
    }
    return acc;
  }, []);
};

const walk = (nodes, fn, depth = 0) => nodes.forEach((n) => {
  fn(n, depth);
  walk(n.children || [], fn, depth + 1);
});

const Highlight = ({ text, term }) => {
  if (!term) return text;
  const i = text.toLowerCase().indexOf(term);
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded bg-yellow-200 px-0.5 text-gray-900">{text.slice(i, i + term.length)}</mark>
      {text.slice(i + term.length)}
    </>
  );
};
Highlight.propTypes = { text: PropTypes.string.isRequired, term: PropTypes.string };

const CountChip = ({ icon: Icon, value, label, className = "" }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${className}`}
    title={label}
  >
    <Icon className="h-3 w-3" aria-hidden="true" />
    {value}
    <span className="sr-only sm:not-sr-only sm:font-normal">{label}</span>
  </span>
);
CountChip.propTypes = {
  icon: PropTypes.elementType.isRequired,
  value: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
  className: PropTypes.string,
};

const TreeNode = ({ node, depth, expanded, onToggle, term, onAdd, onEdit, onDelete }) => {
  const kids = node.children || [];
  const hasKids = kids.length > 0;
  const isOpen = hasKids && (term ? true : expanded.has(node.id));
  const style = levelStyle(depth);
  const childCount = node.children_count ?? kids.length;
  const own = node.products_count ?? 0;
  const total = node.total_products_count ?? own;

  return (
    <li role="treeitem" aria-expanded={hasKids ? isOpen : undefined} aria-level={depth + 1}>
      <div
        className={`group relative flex items-center gap-1.5 rounded-xl border bg-white py-2 pl-2.5 pr-1.5 sm:gap-2 sm:pl-3 sm:pr-2 transition hover:border-gray-300 hover:shadow-sm ${
          isOpen ? "border-gray-300 shadow-sm" : "border-gray-200"
        }`}
      >
        <span className={`absolute left-0 top-2 bottom-2 w-1 rounded-r ${style.bar}`} aria-hidden="true" />

        <button
          type="button"
          onClick={() => hasKids && onToggle(node.id)}
          disabled={!hasKids}
          aria-label={hasKids ? `${node.name} ${isOpen ? "বন্ধ করুন" : "খুলুন"}` : undefined}
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition ${
            hasKids ? "text-gray-600 hover:bg-gray-100" : "cursor-default text-transparent"
          }`}
        >
          <ChevronRight className={`h-4 w-4 transition-transform duration-300 ${isOpen ? "rotate-90" : ""}`} />
        </button>

        {node.icon?.file_name ? (
          <img
            src={`${imgBaseUrl}/${node.icon.file_name}`}
            alt=""
            loading="lazy"
            className="hidden h-9 w-9 shrink-0 rounded-lg border border-gray-200 object-cover sm:block"
          />
        ) : (
          <div className="hidden h-9 w-9 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-400 sm:grid">
            {isOpen ? <FolderOpen className="h-4 w-4" /> : <Folder className="h-4 w-4" />}
          </div>
        )}

        <button
          type="button"
          onClick={() => hasKids && onToggle(node.id)}
          className="min-w-0 flex-1 text-left"
        >
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="break-words text-sm font-semibold text-gray-800 [overflow-wrap:anywhere]">
              <Highlight text={node.name || ""} term={term} />
            </span>
            <span className={`rounded-full border px-1.5 py-px text-[10px] font-medium ${style.chip}`}>
              {style.label}
            </span>
            {Boolean(node.featured) && (
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-label="ফিচার্ড" />
            )}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5">
            <CountChip
              icon={GitBranch}
              value={childCount}
              label="সাবক্যাটাগরি"
              className={childCount ? "border-blue-200 bg-blue-50 text-blue-700" : "border-gray-200 bg-gray-50 text-gray-400"}
            />
            <CountChip
              icon={Package}
              value={own}
              label="প্রোডাক্ট"
              className={own ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-gray-200 bg-gray-50 text-gray-400"}
            />
            {hasKids && total !== own && (
              <CountChip icon={Layers} value={total} label="মোট (সব সাবসহ)" className="border-amber-200 bg-amber-50 text-amber-700" />
            )}
          </span>
        </button>

        <div className="flex shrink-0 flex-col items-center gap-0.5 sm:flex-row sm:opacity-60 sm:transition sm:group-hover:opacity-100">
          <button
            type="button"
            onClick={() => onAdd(node)}
            className="rounded-lg p-1.5 text-green-600 hover:bg-green-50"
            title="সাবক্যাটাগরি যোগ করুন"
            aria-label={`${node.name}-এ সাবক্যাটাগরি যোগ করুন`}
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(node)}
            className="rounded-lg p-1.5 text-blue-500 hover:bg-blue-50"
            title="সম্পাদনা"
            aria-label={`${node.name} সম্পাদনা`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(node)}
            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
            title="মুছুন"
            aria-label={`${node.name} মুছুন`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {hasKids && (
        // "Shutter": the row grows from 0fr to 1fr so the children slide open.
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          {/* Closed groups stay in the page for the animation, but can't be focused or read out. */}
          <div className="overflow-hidden" {...(isOpen ? {} : { inert: "", "aria-hidden": true })}>
            <ul role="group" className="relative ml-2.5 mt-2 space-y-2 border-l-2 border-dashed border-gray-200 pl-2 sm:ml-7 sm:pl-4">
              {kids.map((child) => (
                <TreeNode
                  key={child.id}
                  node={child}
                  depth={depth + 1}
                  expanded={expanded}
                  onToggle={onToggle}
                  term={term}
                  onAdd={onAdd}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </ul>
          </div>
        </div>
      )}
    </li>
  );
};

const nodeShape = PropTypes.shape({
  id: PropTypes.number.isRequired,
  name: PropTypes.string,
  children: PropTypes.array,
  children_count: PropTypes.number,
  products_count: PropTypes.number,
  total_products_count: PropTypes.number,
  featured: PropTypes.oneOfType([PropTypes.bool, PropTypes.number]),
  icon: PropTypes.shape({ file_name: PropTypes.string }),
});

TreeNode.propTypes = {
  node: nodeShape.isRequired,
  depth: PropTypes.number.isRequired,
  expanded: PropTypes.instanceOf(Set).isRequired,
  onToggle: PropTypes.func.isRequired,
  term: PropTypes.string,
  onAdd: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

const StatCard = ({ icon: Icon, label, value, tone }) => (
  <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3">
    <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${tone}`}>
      <Icon className="h-5 w-5" />
    </div>
    <div className="min-w-0">
      <p className="text-lg font-bold leading-tight text-gray-800">{value}</p>
      <p className="truncate text-xs text-gray-500">{label}</p>
    </div>
  </div>
);
StatCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  tone: PropTypes.string.isRequired,
};

/**
 * Admin category tree: parent → child → grandchild, opened like a shutter,
 * with sub-category and product counts on every row.
 */
const CategoryTreeView = ({ searchTerm = "", onAdd, onEdit, onDelete }) => {
  const { data, isLoading, isFetching, isError } = useListCategoriesWithChildrenQuery({ include_orphans: 1 });
  const tree = useMemo(() => data?.data || [], [data]);
  const term = searchTerm.trim().toLowerCase();
  const visible = useMemo(() => filterTree(tree, term), [tree, term]);
  const [expanded, setExpanded] = useState(() => new Set());

  const stats = useMemo(() => {
    let total = 0;
    let products = 0;
    let deepest = 0;
    walk(tree, (n, depth) => {
      total += 1;
      products += n.products_count ?? 0;
      deepest = Math.max(deepest, depth + 1);
    });
    return { total, roots: tree.length, deepest, products };
  }, [tree]);

  const toggle = (id) => setExpanded((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });

  const expandAll = () => {
    const ids = new Set();
    walk(tree, (n) => { if (n.children?.length) ids.add(n.id); });
    setExpanded(ids);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center rounded-xl border border-gray-200 bg-white py-16">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
        ক্যাটাগরি লোড করা যায়নি। পেজটি রিফ্রেশ করুন।
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={FolderTree} label="মোট ক্যাটাগরি" value={stats.total} tone="bg-red-50 text-red-600" />
        <StatCard icon={Folder} label="মূল ক্যাটাগরি" value={stats.roots} tone="bg-blue-50 text-blue-600" />
        <StatCard icon={Layers} label="সর্বোচ্চ স্তর" value={stats.deepest} tone="bg-purple-50 text-purple-600" />
        <StatCard icon={Package} label="মোট প্রোডাক্ট" value={stats.products} tone="bg-emerald-50 text-emerald-600" />
      </div>

      <div className={`rounded-xl border border-gray-200 bg-gray-50/60 p-3 sm:p-4 ${isFetching ? "opacity-60" : ""}`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-gray-500">
            {term
              ? `"${searchTerm.trim()}" — মিলেছে এমন ক্যাটাগরি ও তাদের মূল দেখানো হচ্ছে`
              : "ক্যাটাগরিতে ক্লিক করলে সাবক্যাটাগরি খুলবে"}
          </p>
          {!term && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={expandAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                <ChevronsUpDown className="h-3.5 w-3.5" /> সব খুলুন
              </button>
              <button
                type="button"
                onClick={() => setExpanded(new Set())}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                <ChevronsDownUp className="h-3.5 w-3.5" /> সব বন্ধ করুন
              </button>
            </div>
          )}
        </div>

        {visible.length === 0 ? (
          <div className="py-12 text-center">
            <FolderTree className="mx-auto mb-3 h-12 w-12 text-gray-300" />
            <p className="text-sm font-medium text-gray-500">
              {term ? "কোনো ক্যাটাগরি পাওয়া যায়নি।" : "এখনো কোনো ক্যাটাগরি যোগ করা হয়নি।"}
            </p>
          </div>
        ) : (
          <ul role="tree" aria-label="ক্যাটাগরি ট্রি" className="space-y-2">
            {visible.map((node) => (
              <TreeNode
                key={node.id}
                node={node}
                depth={0}
                expanded={expanded}
                onToggle={toggle}
                term={term}
                onAdd={onAdd}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

CategoryTreeView.propTypes = {
  searchTerm: PropTypes.string,
  onAdd: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default CategoryTreeView;
