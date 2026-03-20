import { Card } from "../ui/card";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full my-12 px-3 sm:px-4">
      <Card className="max-w-6xl mx-auto p-6 rounded-2xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center justify-between w-full gap-4 flex-row">
            <img src="/textLogo.svg" alt="SPŠE API Logo" id="bg" className="h-6 opacity-80 filter-none" />
            <p className="dark:text-gray-400 text-gray-800 text-sm">
              &copy; {currentYear} Rozšířeno studenty ze 4.I (2022-2026)
            </p>
          </div>
        </div>
      </Card>
    </footer>
  );
}