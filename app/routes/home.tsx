import type {Route} from "./+types/home";
// @ts-ignore
import ImageCollage from "~/components/ImageCollage.jsx";

export default function Home() {
  return <main className="min-h-screen bg-gray-50 py-8">
    <div className="container mx-auto">
      <h1 className="text-xl font-medium text-center mb-4">图片拼贴工具</h1>
      <ImageCollage/>
    </div>
  </main>;
}
