import { renderToString } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { Layout } from "./Layout";

const { useAuth } = vi.hoisted(() => ({
  useAuth: vi.fn(),
}));

vi.mock("../context/AuthContext", () => ({
  useAuth,
}));

function renderLayout(initialPath: string) {
  return renderToString(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/admin" element={<div>Admin content</div>} />
          <Route path="/my-loans" element={<div>Client content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("Layout sidebar", () => {
  it("renders the desktop sidebar with admin navigation and profile", () => {
    useAuth.mockReturnValue({
      profile: { role: "admin", full_name: "Alex Admin" },
      signOut: vi.fn(),
    });

    const html = renderLayout("/admin");
    expect(html).toContain('<aside aria-label="Sidebar"');
    expect(html).toContain("Admin Portal");
    expect(html).toContain("Dashboard");
    expect(html).toContain("Clients");
    expect(html).toContain("Loans");
    expect(html).toContain("Alex Admin");
    expect(html).toContain("Lender Admin");
    expect(html).toContain("Admin content");
  });

  it("renders borrower navigation links for client users", () => {
    useAuth.mockReturnValue({
      profile: { role: "client", full_name: "Jamie Borrower" },
      signOut: vi.fn(),
    });

    const html = renderLayout("/my-loans");
    expect(html).toContain('<aside aria-label="Sidebar"');
    expect(html).toContain("Borrower Portal");
    expect(html).toContain("My Loans");
    expect(html).toContain("Profile");
    expect(html).toContain("Jamie Borrower");
    expect(html).toContain("Borrower");
    expect(html).toContain("Client content");
  });
});
