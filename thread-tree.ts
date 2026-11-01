import type { PluginSidebarThread } from "@get-bb/plugin-sdk/app";
import { getThreadIndicator } from "./thread-status";

export const THREAD_COLLAPSE_KEY = "project-folders:collapsed-threads";
export type ThreadBranch = {
  thread: PluginSidebarThread;
  children: ThreadBranch[];
  /** Family activity affects filtering/sorting, never the actual chat metadata. */
  summary: PluginSidebarThread;
  statusThread: PluginSidebarThread;
  descendants: number;
};

/** Only nest within the supplied section/project. Missing parents stay visible. */
export function buildThreadForest(
  threads: readonly PluginSidebarThread[],
): ThreadBranch[] {
  const nodes = new Map<string, ThreadBranch>();
  for (const thread of threads) {
    if (!thread.isArchived && !nodes.has(thread.id))
      nodes.set(thread.id, {
        thread,
        children: [],
        summary: thread,
        statusThread: thread,
        descendants: 0,
      });
  }
  const roots: ThreadBranch[] = [];
  for (const node of nodes.values()) {
    let parent = nodes.get(node.thread.parentThreadId ?? "");
    if (parent?.thread.projectId !== node.thread.projectId) parent = undefined;
    // Malformed cyclic relationships must never hide a chat or recurse forever.
    const seen = new Set([node.thread.id]);
    let cursor = parent;
    while (cursor) {
      if (seen.has(cursor.thread.id)) {
        parent = undefined;
        break;
      }
      seen.add(cursor.thread.id);
      const next = nodes.get(cursor.thread.parentThreadId ?? "");
      cursor =
        next?.thread.projectId === node.thread.projectId ? next : undefined;
    }
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  const priority = { idle: 0, ready: 1, running: 2, error: 3 };
  const summarize = (node: ThreadBranch) => {
    for (const child of node.children) summarize(child);
    const family = [
      node.thread,
      ...node.children.map((child) => child.summary),
    ];
    node.descendants = node.children.reduce(
      (n, child) => n + child.descendants + 1,
      0,
    );
    for (const child of node.children) {
      if (
        priority[getThreadIndicator(child.statusThread).state] >
        priority[getThreadIndicator(node.statusThread).state]
      )
        node.statusThread = child.statusThread;
    }
    const state = getThreadIndicator(node.statusThread).state;
    node.summary = {
      ...node.thread,
      updatedAt: Math.max(
        ...family.map((t) => Math.max(t.updatedAt, t.createdAt)),
      ),
      latestAttentionAt: Math.max(...family.map((t) => t.latestAttentionAt)),
      lastReadAt: Math.max(...family.map((t) => t.lastReadAt ?? 0)),
      isUnread: family.some((t) => t.isUnread),
      isPinned: family.some((t) => t.isPinned),
      status:
        state === "running"
          ? "active"
          : state === "error"
            ? "error"
            : node.thread.status,
    };
  };
  for (const root of roots) summarize(root);
  return roots;
}

/** Ancestors of a selected chat, bounded even for corrupt parent relationships. */
export function threadAncestors(
  threads: readonly PluginSidebarThread[],
  activeId: string | null,
): string[] {
  const byId = new Map(
    threads.filter((t) => !t.isArchived).map((t) => [t.id, t]),
  );
  const result: string[] = [],
    seen = new Set<string>();
  let current = activeId ? byId.get(activeId) : undefined;
  while (current) {
    seen.add(current.id);
    const parent = byId.get(current.parentThreadId ?? "");
    if (
      !parent ||
      parent.projectId !== current.projectId ||
      seen.has(parent.id)
    )
      break;
    result.push(parent.id);
    current = parent;
  }
  return result;
}
