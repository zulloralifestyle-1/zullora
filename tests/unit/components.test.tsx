// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Breadcrumbs, Price, Stars, EmptyState } from "@/components/ui/primitives";

// Breadcrumbs include a Back button that uses the app router.
const push = vi.fn();
const back = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, back }), usePathname: () => "/" }));

afterEach(cleanup);

describe("Price", () => {
  it("shows the PKR price", () => {
    render(<Price price={19900} />);
    expect(screen.getByText("Rs. 199")).toBeTruthy();
  });
  it("shows the original price struck through with an accessible label when on sale", () => {
    const { container } = render(<Price price={15000} regular={20000} size="lg" />);
    expect(screen.getByText("Rs. 150")).toBeTruthy();
    expect(container.querySelector(".line-through")?.textContent).toContain("Was");
    expect(screen.getByText("Save 25%")).toBeTruthy();
  });
});

describe("Breadcrumbs", () => {
  it("renders an accessible trail with the current page marked and JSON-LD", () => {
    const { container } = render(<Breadcrumbs items={[{ name: "Shop", path: "/shop" }, { name: "Shawls", path: "/category/shawls" }]} />);
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy();
    expect(screen.getByText("Shawls").getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    const ld = container.querySelector('script[type="application/ld+json"]');
    expect(JSON.parse(ld!.innerHTML)["@type"]).toBe("BreadcrumbList");
  });
  it("has a Back button that opens the parent page when the visitor landed here directly", () => {
    render(<Breadcrumbs items={[{ name: "Shop", path: "/shop" }, { name: "Shawls", path: "/category/shawls" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(push).toHaveBeenCalledWith("/shop");
    expect(back).not.toHaveBeenCalled();
  });
});

describe("Stars & EmptyState", () => {
  it("exposes the rating to screen readers", () => {
    render(<Stars rating={4} />);
    expect(screen.getByRole("img", { name: "Rated 4 out of 5" })).toBeTruthy();
  });
  it("renders an action link", () => {
    render(<EmptyState title="Empty" action={{ href: "/shop", label: "Shop now" }} />);
    expect(screen.getByRole("link", { name: "Shop now" }).getAttribute("href")).toBe("/shop");
  });
});
