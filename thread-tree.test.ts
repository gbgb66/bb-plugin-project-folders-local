import { expect, it } from "vitest";
import type { PluginSidebarThread } from "@get-bb/plugin-sdk/app";
import { buildThreadForest, threadAncestors } from "./thread-tree";
const chat = (
  id: string,
  parentThreadId: string | null = null,
  extra: Partial<PluginSidebarThread> = {},
): PluginSidebarThread => ({
  id,
  parentThreadId,
  projectId: "p1",
  href: "/threads/" + id,
  title: id,
  titleFallback: null,
  status: "idle",
  archivedAt: null,
  pinnedAt: null,
  sectionId: null,
  originKind: null,
  originPluginId: null,
  providerId: "codex",
  hasPendingInteraction: false,
  activity: {
    workflows: 0,
    backgroundAgents: 0,
    backgroundCommands: 0,
    planMode: 0,
    goals: 0,
  },
  indicator: "none",
  indicatorLabel: null,
  isUnread: false,
  isPinned: false,
  isArchived: false,
  environment: null,
  host: null,
  createdAt: 1,
  updatedAt: 2,
  lastReadAt: 2,
  latestAttentionAt: 1,
  ...extra,
});
it("promotes an archived or absent parents child without reintroducing the parent", () => {
  const forest = buildThreadForest([
    chat("archived", null, { isArchived: true }),
    chat("child", "archived"),
    chat("orphan", "missing"),
  ]);
  expect(forest.map((n) => n.thread.id)).toEqual(["child", "orphan"]);
});
it("does not attach across projects or duplicate repeated records", () => {
  const a = chat("a");
  const forest = buildThreadForest([a, a, chat("b", "a", { projectId: "p2" })]);
  expect(forest.map((n) => n.thread.id)).toEqual(["a", "b"]);
});
it("aggregates descendant activity without altering the actual parent or caller data", () => {
  const root = Object.freeze(chat("root"));
  const child = Object.freeze(
    chat("child", "root", {
      updatedAt: 90,
      isUnread: true,
      isPinned: true,
      status: "active",
      indicator: "runtime",
    }),
  );
  const [branch] = buildThreadForest(Object.freeze([root, child]));
  expect(branch.thread).toBe(root);
  expect(branch.summary).toMatchObject({
    id: "root",
    createdAt: 1,
    updatedAt: 90,
    isUnread: true,
    isPinned: true,
    status: "active",
  });
  expect(branch.statusThread).toBe(child);
  expect(branch.descendants).toBe(1);
  expect(root).toMatchObject({
    updatedAt: 2,
    isUnread: false,
    isPinned: false,
    status: "idle",
  });
});
it("cuts malformed cycles while retaining every chat exactly once", () => {
  const forest = buildThreadForest([
    chat("a", "b"),
    chat("b", "c"),
    chat("c", "a"),
    chat("self", "self"),
  ]);
  expect(forest.map((n) => n.thread.id)).toEqual(["a", "b", "c", "self"]);
  expect(forest.every((n) => n.children.length === 0)).toBe(true);
});
it("finds selected ancestors while bounding cycles and respecting project ownership", () => {
  expect(
    threadAncestors([chat("a"), chat("b", "a"), chat("c", "b")], "c"),
  ).toEqual(["b", "a"]);
  expect(threadAncestors([chat("a", "b"), chat("b", "a")], "a")).toEqual(["b"]);
  expect(
    threadAncestors([chat("a"), chat("b", "a", { projectId: "p2" })], "b"),
  ).toEqual([]);
});
