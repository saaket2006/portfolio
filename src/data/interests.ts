import type {
  FunActivityItem,
  FunGameItem,
  FunMediaItem,
  FunSportItem,
} from "@/types/portfolio";

export const steamProfileUrl =
  "https://steamcommunity.com/profiles/76561199259471586/";

export const funGames: readonly FunGameItem[] = [
  {
    id: "gta-v",
    title: "Grand Theft Auto V",
    image: "/api/media/c32af69e565d7fb73f146d58bcbc08419c7d28ebb471fde55fc9769cbf79d3a5",
    ambientColor: "rgba(34, 197, 94, 0.22)",
    source: "Steam Store CDN (App 271590)",
  },
  {
    id: "f1-series",
    title: "F1 Game Series",
    image: "/api/media/3d289abc13da1d6a5caf4cf894d7b141ef7ca80950b09cfebf69f747d6e0524f",
    ambientColor: "rgba(225, 29, 72, 0.22)",
    source: "Steam Store CDN (App 2488620)",
  },
  {
    id: "spider-man",
    title: "Marvel's Spider-Man Series",
    image: "/api/media/bfe7f6bcfde50260fa8ee8443ae48555b1355f1f1461931b30b5eb57830e866a",
    ambientColor: "rgba(239, 68, 68, 0.22)",
    source: "Steam Store CDN (App 1817070)",
  },
  {
    id: "batman-arkham",
    title: "Batman: Arkham Series",
    image: "/api/media/226d2d9bb0e21efc9baab1f2d3d1b39ba304dc10139d535e850a745a895a3ac0",
    ambientColor: "rgba(59, 130, 246, 0.22)",
    source: "Steam Store CDN (App 208650)",
  },
  {
    id: "detroit-become-human",
    title: "Detroit: Become Human",
    image: "/api/media/46a7a2016e8a6d5ad6c25f620639500df000d628bae65d1ec2adb37c02a6b7b0",
    ambientColor: "rgba(14, 165, 233, 0.22)",
    source: "Steam Store CDN (App 1222140)",
  },
  {
    id: "uncharted",
    title: "Uncharted Series",
    image: "/api/media/e4acba86b835c573a9f3b3e381306a7957600291ef8f0fa3ea22a4d8c42a4e48",
    ambientColor: "rgba(217, 119, 6, 0.22)",
    source: "Steam Store CDN (App 1659420)",
  },
  {
    id: "red-dead-redemption-2",
    title: "Red Dead Redemption 2",
    image: "/api/media/2f6cdf351e8c7cd183c382238d9a4a58cf0a2e9783196bf400885f67094403a6",
    ambientColor: "rgba(220, 38, 38, 0.24)",
    source: "Steam Store CDN (App 1174180)",
  },
];

export const funMoviesAndFranchises: readonly FunMediaItem[] = [
  {
    id: "mcu",
    title: "Marvel Cinematic Universe (MCU)",
    category: "movies",
    image: "/api/media/4f0fe5efcbf919e4c3ec566181cb0956e56bd5cb1a38cae3523b9a9aa0618558",
    subtitle: "Cinematic Universe",
    source: "Wikipedia (Avengers: Endgame)",
  },
  {
    id: "dc",
    title: "DC",
    category: "movies",
    image: "/api/media/1fa21119a5b6cbfed854b5e1a116e0f4ba8925756cc3eb760e84c58a9ea83c6b",
    fit: "contain",
    subtitle: "Franchise",
    source: "Wikipedia (DC)",
  },
  {
    id: "the-godfather",
    title: "The Godfather Franchise",
    category: "movies",
    image: "/api/media/151dece1d705b869a5948ab1b46145461cc3087bd324f5e5faa3e7725ef77296",
    subtitle: "Film Trilogy",
    source: "Wikipedia (The Godfather)",
  },
  {
    id: "war",
    title: "War",
    category: "movies",
    image: "/api/media/b9bcd064940afbc31e21fc6c21895f19859f0d0e30d056f8e4bc7947b518d6fa",
    subtitle: "Directed by Siddharth Anand, 2019",
    source: "Wikipedia (War 2019 film)",
  },
];

export const funSeries: readonly FunMediaItem[] = [
  {
    id: "the-flash",
    title: "The Flash",
    category: "series",
    image: "/api/media/cf8bb1f38ecea59df002dcf33b8d3a9832ca5297794845ecc82dcdea80326c4b",
    source: "TVMaze",
  },
  {
    id: "supernatural",
    title: "Supernatural",
    category: "series",
    image: "/api/media/885531b1860dc2d7f92c21caf0bc5668b2c094b5f5813a10139621e496c1dd21",
    source: "TVMaze",
  },
  {
    id: "suits",
    title: "Suits",
    category: "series",
    image: "/api/media/b53e88ecf3e619ae0eb1510fbf91f803f163faf95a0cfaa8e4422aa38561ebfd",
    source: "TVMaze",
  },
  {
    id: "lucifer",
    title: "Lucifer",
    category: "series",
    image: "/api/media/cb13f14b67b4fc7070d08d680d742494949acd0d4b4b3f9c1ccf2477af439c4a",
    source: "TVMaze",
  },
  {
    id: "loki",
    title: "Loki",
    category: "series",
    image: "/api/media/a7a4b4d3c3abb6ff7a9979139a20469cc899338144d63eb5a54f4cd8ac5a1cfb",
    source: "TVMaze",
  },
  {
    id: "house-md",
    title: "House M.D.",
    category: "series",
    image: "/api/media/c81b723992f67709a4008a1c2fbb24f99b0df380b8044d53e0b57c0775c4498d",
    source: "TVMaze",
  },
];

export const funFollowedSports: readonly FunSportItem[] = [
  {
    id: "formula-1",
    title: "Formula 1",
    image: "/api/media/b72933956fb698dc4fe6fa4c53b752813231f9c294b7c8074a328ec3ad23dbb3",
    subtitle: "Motorsport",
    source: "Wikimedia Commons / Wikipedia",
  },
  {
    id: "cricket",
    title: "Cricket",
    image: "/api/media/5e8b010d1d5f61f6222019c970e7ee6b33753ab88bff14b486bdc9f7fe859689",
    subtitle: "Bat & Ball",
    source: "Wikimedia Commons / Wikipedia",
  },
];

export const funActivities: readonly FunActivityItem[] = [
  {
    id: "badminton",
    title: "Badminton",
    image: "/api/media/25d864c6642c0d64e570d9e42e51887cea8915d578fbf9e3dad310a1c9e031a3",
    source: "Wikimedia Commons / Wikipedia",
  },
  {
    id: "swimming",
    title: "Swimming",
    image: "/api/media/8bb56d1ac6a4dc41f1369bcd7893b5acd7a589d39b657496053e82dec4baf5e9",
    source: "Wikimedia Commons / Wikipedia",
  },
  {
    id: "cricket-active",
    title: "Cricket",
    image: "/api/media/8189bb60fabaab78964b9b95b1f18c54779e630bffab643a597cae3238efd63f",
    source: "Wikimedia Commons (CC BY-SA 4.0)",
  },
  {
    id: "roller-skating",
    title: "Roller Skating",
    image: "/api/media/93a5e62a2aea241e0ff25d44a362a6faf3622600c1201a3bdd0c9638c0ecf100",
    source: "Wikimedia Commons / Wikipedia",
  },
];
