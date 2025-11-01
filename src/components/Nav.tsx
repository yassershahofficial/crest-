import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";

const Nav = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-gray-700 hover:text-green-600 transition"
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {isOpen && (
        <div className="absolute left-4 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-2">
          <ul className="text-gray-700 font-medium">
            <li className="px-4 py-2 hover:bg-green-50 hover:text-green-600 cursor-pointer">
              <Link to="/" onClick={() => setIsOpen(false)}>Home</Link>
            </li>
            <li className="px-4 py-2 hover:bg-green-50 hover:text-green-600 cursor-pointer">
              <Link to="/video" onClick={() => setIsOpen(false)}>Video</Link>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
}

export default Nav