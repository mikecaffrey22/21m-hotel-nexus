// Who is known to hold bitcoin, and how much, typed in and updated by hand. The public companies come from CoinGecko
// instead (usePublicCompanies in App.jsx).
export const KNOWN_ENTITIES = [
  // Monument
  { name: "Nakamoto Floors", country: "∅", total_holdings: 1100000, type: "Monument", note: "Sealed. Empty. As designed. The scarcity itself." },
  // ETFs
  { name: "BlackRock iShares (IBIT)", country: "🇺🇸", total_holdings: 568000, type: "ETF", note: "Largest Bitcoin ETF in the world" },
  { name: "Fidelity (FBTC)", country: "🇺🇸", total_holdings: 201815, type: "ETF", note: "Fidelity Wise Origin Bitcoin Fund" },
  { name: "Grayscale (GBTC)", country: "🇺🇸", total_holdings: 167683, type: "ETF", note: "First major Bitcoin trust, converted to spot ETF" },
  { name: "ARK 21Shares (ARKB)", country: "🇺🇸", total_holdings: 48978, type: "ETF", note: "ARK Invest and 21Shares spot Bitcoin ETF" },
  { name: "Bitwise (BITB)", country: "🇺🇸", total_holdings: 40230, type: "ETF", note: "Bitwise Bitcoin ETF" },
  // Governments
  { name: "United States", country: "🇺🇸", total_holdings: 207000, type: "Government", note: "Strategic Bitcoin Reserve + seized assets" },
  { name: "China", country: "🇨🇳", total_holdings: 194000, type: "Government", note: "Seized assets — banned crypto but kept the coins" },
  { name: "United Kingdom", country: "🇬🇧", total_holdings: 61000, type: "Government", note: "Seized from money laundering operations" },
  { name: "Ukraine", country: "🇺🇦", total_holdings: 46351, type: "Government", note: "Donated by the world during the war" },
  { name: "Bhutan", country: "🇧🇹", total_holdings: 10635, type: "Government", note: "Mined with hydroelectric power from the Himalayas" },
  { name: "El Salvador", country: "🇸🇻", total_holdings: 6101, type: "Government", note: "First nation to adopt Bitcoin as legal tender" },
  // Private Companies
  { name: "Block.one", country: "🇭🇰", total_holdings: 140000, type: "Private Company", note: "Creators of EOS, one of the largest private holders" },
  { name: "Tether", country: "🇻🇬", total_holdings: 96124, type: "Private Company", note: "Stablecoin giant backs reserves with Bitcoin" },
  { name: "SpaceX", country: "🇺🇸", total_holdings: 8285, type: "Private Company", note: "Private space launch company holds Bitcoin" },
  { name: "Cardone Capital", country: "🇺🇸", total_holdings: 2000, type: "Private Company", note: "Estimated — hybrid real estate + BTC funds" },
];

// Under the tower and the list
export const HOTEL_STORY = "Look at the Hotel. Most of the lights are on. Millions of ₿elievers checked in quietly — no announcements, no press releases, no SEC filings. They just hold their keys and keep the lights burning. The dark windows and blacked-out floors belong to the lost — coins that will never move again. At the very top, the Nakamoto Floors sit sealed and silent. At the bottom, the foundation is still being poured. The Hotel won't be finished until 2140.";
export const HOLDERS_NOTE = "Public company data updates live via CoinGecko. Government, ETF, private company, and individual holdings are updated periodically. Nakamoto Floors represent the estimated coins held in Satoshi's original wallets — untouched since the beginning. Numbers marked as estimated are based on the best publicly available data.";
