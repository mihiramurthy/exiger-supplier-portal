import { Search } from "lucide-react";
import React from "react";
import { Input } from "../ui/input";

function Header() {
  return (
    <header className="flex flex-row items-center justify-center w-full z-10 pb-2">
      <div className="flex flex-row justify-evenly max-w-xl w-full">
        <div className="relative flex items-center grow-2">
          <Search size={16} className="absolute left-3 z-10 text-primary"></Search>
          <Input
            placeholder="Search"
            className="pl-8 border w-full rounded-full font-semibold bg-card"
          ></Input>
        </div>
      </div>
    </header>
  );
}

export default Header;
