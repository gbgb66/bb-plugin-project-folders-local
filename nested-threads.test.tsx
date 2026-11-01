// @vitest-environment jsdom
import { beforeAll, afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, within } from "@testing-library/react";
import { loadPluginApp, renderSlot } from "@get-bb/plugin-sdk/testing/app";
import type { PluginSidebarThread } from "@get-bb/plugin-sdk/app";
import { installTestMatchMedia } from "./test-match-media";
let app: Awaited<ReturnType<typeof loadPluginApp>>;
beforeAll(async () => {
  installTestMatchMedia();
  app = await loadPluginApp(() => import("./app"));
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});
const root = {
  id: "p1",
  projectId: "p1",
  hostId: "h1",
  parentId: null,
  path: "/work",
  name: "Project",
};
const thread = (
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
  environment: {
    id: "e1",
    name: null,
    branchName: null,
    providerId: null,
    workspaceDisplayKind: null,
  },
  host: { id: "h1", name: "Mac" },
  createdAt: Date.now() - 1000,
  updatedAt: Date.now(),
  lastReadAt: Date.now(),
  latestAttentionAt: Date.now(),
  ...extra,
});
function mount(
  threads: PluginSidebarThread[],
  activeThreadId: string | null = null,
  bindings: Record<string, string> = {},
) {
  return renderSlot(
    app.threadLists[0]!,
    { activeThreadId, onNavigate() {} },
    {
      sidebarThreads: { threads, projects: [] },
      sdk: { threads: { update: async () => ({}) } },
      rpc: {
        list: () => ({
          folders: [
            { ...root, id: "f1", path: "/work/Section", name: "Section" },
          ],
          roots: [root],
          bindings,
          errors: [],
        }),
      },
    },
  );
}
it("keeps the five BEVAL children out of the flat root; expansion shows them once under their parent", async () => {
  const view = mount([
    thread("Audit"),
    ...Array.from({ length: 5 }, (_, i) => thread(`BEVAL-0${i + 1}`, "Audit")),
  ]);
  await view.findByRole("link", { name: "Audit" });
  expect(view.queryByRole("link", { name: "BEVAL-01" })).toBeNull();
  const toggle = view.getByRole("button", {
    name: "Expand child chats: Audit",
  });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(toggle);
  const group = view.getByRole("group", { name: "Child chats: Audit" });
  for (let i = 1; i <= 5; i++)
    expect(
      within(group).getAllByRole("link", { name: `BEVAL-0${i}` }),
    ).toHaveLength(1);
  fireEvent.click(
    view.getByRole("button", { name: "Collapse child chats: Audit" }),
  );
  expect(view.queryByRole("link", { name: "BEVAL-01" })).toBeNull();
  view.lifecycle.unmount();
});
it("persists explicit collapse and expansion across a renderer remount", async () => {
  const ts = [thread("Audit"), thread("Child", "Audit")];
  let view = mount(ts);
  await view.findByRole("link", { name: "Audit" });
  fireEvent.click(
    view.getByRole("button", { name: "Expand child chats: Audit" }),
  );
  view.lifecycle.unmount();
  view = mount(ts);
  await view.findByRole("link", { name: "Child" });
  fireEvent.click(
    view.getByRole("button", { name: "Collapse child chats: Audit" }),
  );
  view.lifecycle.unmount();
  view = mount(ts);
  await view.findByRole("link", { name: "Audit" });
  expect(view.queryByRole("link", { name: "Child" })).toBeNull();
  view.lifecycle.unmount();
});
it("opens ancestors for the selected grandchild and still permits manual collapse", async () => {
  const view = mount(
    [thread("Audit"), thread("Child", "Audit"), thread("Grandchild", "Child")],
    "Grandchild",
  );
  await view.findByRole("link", { name: "Grandchild" });
  fireEvent.click(
    view.getByRole("button", { name: "Collapse child chats: Audit" }),
  );
  expect(view.queryByRole("link", { name: "Grandchild" })).toBeNull();
  view.lifecycle.unmount();
});
it("shows orphaned children and cycle members without losing or duplicating threads", async () => {
  const view = mount([
    thread("Orphan", "missing"),
    thread("A", "B"),
    thread("B", "A"),
    thread("Self", "Self"),
  ]);
  for (const name of ["Orphan", "A", "B", "Self"])
    expect(await view.findAllByRole("link", { name })).toHaveLength(1);
  view.lifecycle.unmount();
});
it("keeps a child filed in another section visible there rather than nesting across sections", async () => {
  const view = mount(
    [
      thread("Audit"),
      thread("Child", "Audit", {
        environment: {
          id: "e2",
          name: null,
          branchName: null,
          providerId: null,
          workspaceDisplayKind: null,
        },
      }),
    ],
    null,
    { e2: "f1" },
  );
  await view.findByRole("link", { name: "Child" });
  expect(
    view.queryByRole("button", { name: "Expand child chats: Audit" }),
  ).toBeNull();
  view.lifecycle.unmount();
});
it("keeps an old parent visible while its collapsed child is working", async () => {
  const old = Date.now() - 8 * 86400000;
  const view = mount([
    thread("Audit", null, {
      createdAt: old,
      updatedAt: old,
      lastReadAt: old,
      latestAttentionAt: old,
    }),
    thread("Working child", "Audit", {
      status: "active",
      indicator: "runtime",
    }),
  ]);
  const link = await view.findByRole("link", { name: "Audit" });
  expect(view.queryByRole("link", { name: "Working child" })).toBeNull();
  expect(
    within(link.closest(".pf-thread") as HTMLElement).getByRole("img", {
      name: "Working",
    }),
  ).toBeTruthy();
  view.lifecycle.unmount();
});
