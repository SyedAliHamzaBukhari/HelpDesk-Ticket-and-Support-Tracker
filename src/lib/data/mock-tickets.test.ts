// @vitest-environment node
import { describe, expect, it } from "vitest";

import { MOCK_TICKETS, canViewTicket, getMockStats, getMockTicket, listMockTickets } from "@/lib/data/mock-tickets";

const customer = { email: "customer@demo.test", role: "customer" as const };
const agent = { email: "agent@demo.test", role: "agent" as const };

describe("mock tickets", () => {
  it("shows customers only their own tickets", () => {
    const visible = listMockTickets(customer);
    expect(visible.length).toBeGreaterThan(0);
    expect(visible.every((ticket) => ticket.requesterEmail === customer.email)).toBe(true);
    expect(visible.length).toBeLessThan(MOCK_TICKETS.length);
  });

  it("shows staff the whole queue, newest first", () => {
    const visible = listMockTickets(agent);
    expect(visible).toHaveLength(MOCK_TICKETS.length);
    const dates = visible.map((ticket) => ticket.createdAt);
    expect([...dates].sort((a, b) => b.localeCompare(a))).toEqual(dates);
  });

  it("blocks a customer from reading somebody else's ticket", () => {
    const otherTicket = MOCK_TICKETS.find((ticket) => ticket.requesterEmail !== customer.email);
    expect(otherTicket).toBeDefined();
    expect(canViewTicket(otherTicket!, customer)).toBe(false);
    expect(canViewTicket(otherTicket!, agent)).toBe(true);
  });

  it("looks tickets up by id and derives queue stats", () => {
    const ticket = MOCK_TICKETS[0];
    expect(getMockTicket(ticket.id)?.reference).toBe(ticket.reference);
    expect(getMockTicket("missing")).toBeUndefined();

    const stats = getMockStats();
    expect(stats.total).toBe(MOCK_TICKETS.length);
    expect(stats.open + stats.inProgress + stats.resolved).toBeLessThanOrEqual(stats.total);
  });
});
