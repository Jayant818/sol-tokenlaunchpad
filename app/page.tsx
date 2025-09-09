import HomepageWrapper from "@/components/Home/Wrappers/HomepageWrapper";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home",
  description: "Home page with balance and airdrop functionality",
}

export default function Home() {
  return (
    <HomepageWrapper />
  );
}
