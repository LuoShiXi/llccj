// app/components/GlobalHeader.tsx
import logo from '~/static/img/LOGO.png'

import { useNavigate } from "react-router";

export default function GlobalHeader() {
  const navigate = useNavigate();

  return (
    <div className="w-full flex flex-row items-center border-b border-green-200 py-1">
      <img
        src={logo}
        alt="logo"
        className="mx-4 cursor-pointer w-10 h-10"
        onClick={() => navigate("/")}
      />
    </div>
  );
}
