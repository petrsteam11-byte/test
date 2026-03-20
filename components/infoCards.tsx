"use client"

import { useRef, useState, useEffect } from "react";
import { Box, Database, MessageSquare, Calendar, Server, Clock, Zap, ArrowRight } from "lucide-react"
import { Card } from "./ui/card"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import Autoplay from "embla-carousel-autoplay"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { spi } from "@/lib/api/sdk"
import { ModuleInfo } from "@/lib/api/types"
import Link from "next/link"

// Mapování identifikátoru modulu na ikonu a popis
const moduleMetadata: Record<string, { icon: React.ReactNode; description: string }> = {
  database: {
    icon: <Database className="w-6 h-6" />,
    description: "Veřejná databáze studentů, tříd a učitelů školy."
  },
  discord: {
    icon: <MessageSquare className="w-6 h-6" />,
    description: "Integrace s Discord serverem školy a propojení účtů."
  },
  bakalari: {
    icon: <Calendar className="w-6 h-6" />,
    description: "Přístup k datům z Bakalářů - rozvrhy, známky a další."
  },
};

const defaultMetadata = {
  icon: <Box className="w-6 h-6" />,
  description: "Modul poskytující různé funkce přes API."
};

// Formátování uptime
function formatUptime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${seconds}s`;
}

// Dynamická šířka karet podle počtu modulů
function getCardBasis(moduleCount: number): string {
  if (moduleCount === 1) return "basis-full";
  if (moduleCount === 2) return "basis-[85%] sm:basis-1/2";
  if (moduleCount === 3) return "basis-[85%] sm:basis-1/2 md:basis-1/3";
  return "basis-[85%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4";
}

export default function InfoCards() {
  const [modules, setModules] = useState<ModuleInfo[]>([]);
  const [uptime, setUptime] = useState<number>(0);
  const [version, setVersion] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  const plugin = useRef(
    Autoplay({ delay: 3000, stopOnInteraction: true })
  )

  useEffect(() => {
    const loadStatus = async () => {
      try {
        const status = await spi.cim.getStatus();
        setModules(status.modules || []);
        setUptime(status.uptime || 0);
        setVersion(status.version || "");
      } catch (error) {
        console.error("Failed to load modules:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadStatus();
  }, []);

  const cardBasis = getCardBasis(modules.length);
  // Nepoužívat loop když je málo modulů
  const shouldLoop = modules.length > 3;

  return (
    <section className="px-3 sm:px-4 pt-16 pb-16 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12 reveal">
          <h2 className="text-3xl font-semibold mb-3">
            Procházejte existující moduly
          </h2>
          {!isLoading && (
            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1">
                <Server className="w-4 h-4" />
                v{version}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                Uptime: {formatUptime(uptime)}
              </span>
              <span className="flex items-center gap-1">
                <Box className="w-4 h-4" />
                {modules.length} modulů
              </span>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-64 h-40 rounded-2xl bg-muted/30 animate-pulse" />
            ))}
          </div>
        ) : (
          <Carousel
            opts={{
              align: "start",
              loop: shouldLoop,
            }}
            plugins={shouldLoop ? [plugin.current] : []}
            className="w-full"
            onMouseEnter={shouldLoop ? plugin.current.stop : undefined}
            onMouseLeave={shouldLoop ? plugin.current.reset : undefined}
          >
            <CarouselContent className="-ml-4">
              {modules.map((module, index) => {
                const metadata = moduleMetadata[module.identifier] || defaultMetadata;

                return (
                  <CarouselItem
                    className={`pl-4 ${cardBasis}`}
                    key={index}
                  >
                    <Link href={`/module/${module.identifier}`} className="block h-full">
                      <Card className="
                        p-5 rounded-2xl border h-full
                        border-white/20 dark:border-zinc-700/50
                        backdrop-blur-lg bg-white/10 dark:bg-zinc-800/30
                        group transition-all duration-300
                        hover:border-emerald-500/50 hover:shadow-lg
                        cursor-pointer flex flex-col
                      ">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 rounded-lg bg-gray-200 dark:bg-zinc-700/50 group-hover:bg-emerald-500/10 transition-colors [&_svg]:w-5 [&_svg]:h-5 [&_svg]:text-primary [&_svg]:group-hover:text-emerald-500 [&_svg]:transition-colors">
                                {metadata.icon}
                              </div>
                              <div>
                                <h3 className="text-base font-semibold capitalize">{module.identifier}</h3>
                                <span className="text-xs text-muted-foreground">v{module.version}</span>
                              </div>
                            </div>
                            <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                          </div>
                          <p className="text-muted-foreground text-sm line-clamp-2">{metadata.description}</p>
                          <div className="flex items-center gap-2 mt-3 flex-wrap">
                            <Badge variant="outline" className="text-xs">
                              {module.endpoints.length} endpointů
                            </Badge>
                            <Badge variant="secondary" className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                              {module.endpoints.filter(e => e.method === 0).length} GET
                            </Badge>
                            <Badge variant="secondary" className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400">
                              {module.endpoints.filter(e => e.method === 1).length} POST
                            </Badge>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  </CarouselItem>
                );
              })}
            </CarouselContent>

            {shouldLoop && (
              <>
                <CarouselPrevious
                  variant="ghost"
                  className="
                    -left-2 sm:-left-12
                    border-white/20 dark:border-zinc-700/50
                    backdrop-blur-lg bg-white/10 dark:bg-zinc-800/30
                    hover:bg-white/20 dark:hover:bg-zinc-700/50
                    hover:text-primary
                    transition-colors
                    hidden sm:flex
                  "
                />
                <CarouselNext
                  variant="ghost"
                  className="
                    -right-2 sm:-right-12
                    border-white/20 dark:border-zinc-700/50
                    backdrop-blur-lg bg-white/10 dark:bg-zinc-800/30
                    hover:bg-white/20 dark:hover:bg-zinc-700/50
                    hover:text-primary
                    transition-colors
                    hidden sm:flex
                  "
                />
              </>
            )}
          </Carousel>
        )}

        {/* Tlačítko Zobrazit vše */}
        {!isLoading && modules.length > 0 && (
          <div className="text-center mt-8">
            <Link href="/modules">
              <Button variant="outline" className="gap-2">
                Zobrazit všechny moduly
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
