import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    {title: "L's Design"},
  ];
}

export default function Home() {
  return <>
    <h1>我是HOME</h1>
  </>;
}
