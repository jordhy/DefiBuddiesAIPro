import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ExternalLink, TrendingUp, TrendingDown } from "lucide-react";
import { useState, useMemo } from "react";
import type { Protocol } from "@shared/schema";

function ProtocolCard({ protocol }: { protocol: Protocol }) {
  const formatNumber = (n: number | null) => {
    if (!n) return "$0";
    if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
    return `$${n.toFixed(0)}`;
  };

  return (
    <Card className="hover-elevate" data-testid={`card-protocol-${protocol.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
              <span className="text-primary font-bold text-sm font-mono">
                {protocol.name.substring(0, 2).toUpperCase()}
              </span>
            </div>
            <div>
              <CardTitle className="text-base">{protocol.name}</CardTitle>
              <Badge variant="secondary" className="mt-1 text-[10px]">
                {protocol.category}
              </Badge>
            </div>
          </div>
          {protocol.website && (
            <a
              href={protocol.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground"
              data-testid={`link-protocol-website-${protocol.id}`}
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
          {protocol.description}
        </p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">TVL</p>
            <p className="text-sm font-mono font-semibold mt-0.5">{formatNumber(protocol.tvl)}</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">24h Vol</p>
            <p className="text-sm font-mono font-semibold mt-0.5">{formatNumber(protocol.volume24h)}</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
              {protocol.apy ? "APY" : "24h"}
            </p>
            {protocol.apy ? (
              <p className="text-sm font-mono font-semibold text-chart-2 mt-0.5">
                {protocol.apy.toFixed(1)}%
              </p>
            ) : (
              <div className="flex items-center gap-1 mt-0.5">
                {protocol.change24h !== null && protocol.change24h !== undefined && (
                  <>
                    {protocol.change24h >= 0 ? (
                      <TrendingUp className="w-3 h-3 text-chart-2" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-destructive" />
                    )}
                    <span className={`text-sm font-mono font-semibold ${
                      protocol.change24h >= 0 ? 'text-chart-2' : 'text-destructive'
                    }`}>
                      {protocol.change24h >= 0 ? "+" : ""}{protocol.change24h.toFixed(1)}%
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Protocols() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const { data: protocols = [], isLoading } = useQuery<Protocol[]>({
    queryKey: ["/api/protocols"],
  });

  const categories = useMemo(() => {
    const cats = new Set(protocols.map((p) => p.category));
    return ["all", ...Array.from(cats).sort()];
  }, [protocols]);

  const filtered = useMemo(() => {
    return protocols.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [protocols, search, categoryFilter]);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-protocols-title">
          Protocol Explorer
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Browse and discover DeFi protocols on the Base ecosystem
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search protocols..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-protocols"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-category-filter">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat === "all" ? "All Categories" : cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-md" />
                  <div>
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-16 mt-1" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4 mt-1" />
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <Skeleton className="h-8" />
                  <Skeleton className="h-8" />
                  <Skeleton className="h-8" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Search className="w-8 h-8 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">No protocols found</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your search or filters</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((protocol) => (
            <ProtocolCard key={protocol.id} protocol={protocol} />
          ))}
        </div>
      )}
    </div>
  );
}
