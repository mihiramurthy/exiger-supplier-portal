import { Conversation } from "./types";

export interface SuggestedCompany {
  id: string;
  name: string;
  tagline: string;
}

export const SUGGESTED_COMPANIES: SuggestedCompany[] = [
  {
    id: "c1",
    name: "McDonald's",
    tagline: "Global Food & Beverage · Active Vendor · Packaging",
  },
  {
    id: "c2",
    name: "Hilton",
    tagline: "Hospitality & Lodging · Logistics Partner",
  },
  {
    id: "c3",
    name: "Starbucks Global",
    tagline: "Food & Beverage · Coffee Sourcing · Global Supply",
  },
  {
    id: "c4",
    name: "Walmart Tech",
    tagline: "Retail Technology · Hardware Operations · US-based",
  },
];

export const CONVERSATIONS: Conversation[] = [
  {
    id: "1",
    client: "McDonald's",
    preview: "Update on the packaging specs...",
    time: "2m ago",
    tag: "ACTIVE VENDOR",
    tagVariant: "active",
    unread: 2,
    messages: [
      {
        id: "m1",
        side: "sent",
        text: "Hi there! I was reviewing the latest packaging specifications for the Q4 rollout. Can we confirm the sustainability metrics on the recycled fiber content?",
        time: "10:42 AM",
      },
      {
        id: "m2",
        side: "received",
        text: "Hello Alex! Yes, we just finalized those metrics. All Q4 packaging will feature 85% post-consumer recycled fiber, exceeding our previous internal goal by 15%.",
        time: "10:45 AM",
        sender: {
          name: "Sarah Jenks",
          role: "Procurement Officer",
          initials: "SJ",
        },
      },
      {
        id: "m3",
        side: "sent",
        text: "That's excellent news. Will the cost basis remain consistent with the Master Service Agreement, or should we expect a delta due to the higher fiber quality?",
        time: "10:52 AM",
      },
    ],
  },
  {
    id: "2",
    client: "Hilton",
    preview: "Regarding the Q3 supply chain report...",
    time: "4h ago",
    tag: "LOGISTICS",
    tagVariant: "logistics",
    messages: [
      {
        id: "h1",
        side: "received",
        text: "Could you send over the updated Q3 supply chain report? We need it by end of week.",
        time: "9:00 AM",
        sender: { name: "James Park", role: "Supply Chain Manager", initials: "JP" },
      },
      {
        id: "h2",
        side: "sent",
        text: "Absolutely, I'll have it over to you by Thursday.",
        time: "9:15 AM",
      },
    ],
  },
  {
    id: "3",
    client: "Starbucks Global",
    preview: "The sourcing agreement for coffee bean...",
    time: "Yesterday",
    messages: [
      {
        id: "sb1",
        side: "sent",
        text: "We'd like to revisit the sourcing agreement terms for the Ethiopian coffee bean contract.",
        time: "Yesterday, 3:10 PM",
      },
    ],
  },
  {
    id: "4",
    client: "Walmart Tech",
    preview: "Revised hardware rollout schedule...",
    time: "2 days",
    messages: [
      {
        id: "wt1",
        side: "received",
        text: "Please find attached the revised hardware rollout schedule for your review.",
        time: "2 days ago",
        sender: { name: "Monica Lee", role: "Operations Lead", initials: "ML" },
      },
    ],
  },
];
