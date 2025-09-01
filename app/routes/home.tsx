import type {Route} from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    {title: "L's Design"},
  ];
}

export default function Home() {
  return <main className="min-h-screen bg-gray-50 py-8">
    <div className="container mx-auto">
      <h1 className="text-xl font-medium text-center mb-4">Welcome to IMeL's Site</h1>
    </div>
  </main>
}
