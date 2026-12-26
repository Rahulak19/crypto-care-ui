import { redirect } from "next/navigation";

export default function Home() {
  // The dashboard is the default landing page; the login page is optional.
  redirect("/dashboard");
}
