import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, Activity, DollarSign, Layers, Zap, ArrowUpRight } from "lucide-react";
import type { Protocol } from "@shared/schema";

function StatCard({ title, value, change, icon: Icon, subtitle }: {
  title: string;
  value: string;
  change?: number;
  icon: any;
  subtitle?: string;
}) {
  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="w-4 h-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight" data-testid={`stat-${title.toLowerCase().replace(/\s/g, '-')}`}>
          {value}
        </div>
        <div className="flex items-center gap-2 mt-1">
          {change !== undefined && (
            <div className={`flex items-center gap-0.5 text-xs ${change >= 0 ? 'text-chart-2' : 'text-destructive'}`}>
              {change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>{Math.abs(change).toFixed(1)}%</span>
            </div>
          )}
          {subtitle && (
            <span className="text-xs text-muted-foreground">{subtitle}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ProtocolRow({ protocol }: { protocol: Protocol }) {
  const formatNumber = (n: number | null) => {
    if (!n) return "$0";
    if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
    return `$${n.toFixed(0)}`;
  };

  return (
    <div
      className="flex items-center justify-between gap-4 py-3 px-4 rounded-md hover-elevate cursor-pointer"
      data-testid={`protocol-row-${protocol.id}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
          <span className="text-primary font-bold text-xs font-mono">
            {protocol.name.substring(0, 2).toUpperCase()}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{protocol.name}</p>
          <p className="text-xs text-muted-foreground">{protocol.category}</p>
        </div>
      </div>
      <div className="flex items-center gap-6 shrink-0">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-mono font-medium">{formatNumber(protocol.tvl)}</p>
          <p className="text-[10px] text-muted-foreground">TVL</p>
        </div>
        {protocol.apy && (
          <div className="text-right hidden md:block">
            <p className="text-sm font-mono text-chart-2">{protocol.apy.toFixed(1)}%</p>
            <p className="text-[10px] text-muted-foreground">APY</p>
          </div>
        )}
        <div className="text-right">
          <p className="text-sm font-mono">{formatNumber(protocol.volume24h)}</p>
          <p className="text-[10px] text-muted-foreground">24h Vol</p>
        </div>
        {protocol.change24h !== null && protocol.change24h !== undefined && (
          <Badge
            variant={protocol.change24h >= 0 ? "default" : "destructive"}
            className="text-[10px] font-mono"
          >
            {protocol.change24h >= 0 ? "+" : ""}{protocol.change24h.toFixed(1)}%
          </Badge>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: protocols = [], isLoading } = useQuery<Protocol[]>({
    queryKey: ["/api/protocols"],
  });

  const totalTvl = protocols.reduce((sum, p) => sum + (p.tvl || 0), 0);
  const totalVolume = protocols.reduce((sum, p) => sum + (p.volume24h || 0), 0);
  const avgChange = protocols.length > 0
    ? protocols.reduce((sum, p) => sum + (p.change24h || 0), 0) / protocols.length
    : 0;

  const formatLargeNumber = (n: number) => {
    if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(0)}M`;
    return `$${n.toFixed(0)}`;
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-dashboard-title">
          Base L2 Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Real-time DeFi intelligence for the Base ecosystem
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-3 w-20 mt-2" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <StatCard
              title="Total TVL"
              value={formatLargeNumber(totalTvl)}
              change={avgChange}
              icon={DollarSign}
              subtitle="across all protocols"
            />
            <StatCard
              title="24h Volume"
              value={formatLargeNumber(totalVolume)}
              change={3.2}
              icon={Activity}
              subtitle="total traded"
            />
            <StatCard
              title="Protocols"
              value={protocols.length.toString()}
              icon={Layers}
              subtitle="active on Base"
            />
            <StatCard
              title="Network"
              value="Base L2"
              icon={Zap}
              subtitle="~$0.005 per tx"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-1">
              <CardTitle className="text-base">Top Protocols</CardTitle>
              <a href="/protocols" className="text-xs text-primary flex items-center gap-1" data-testid="link-view-all-protocols">
                View all <ArrowUpRight className="w-3 h-3" />
              </a>
            </CardHeader>
            <CardContent className="p-0 pb-2">
              {isLoading ? (
                <div className="space-y-3 p-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {protocols.slice(0, 5).map((protocol) => (
                    <ProtocolRow key={protocol.id} protocol={protocol} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Base Network Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Chain ID</span>
                <span className="text-sm font-mono" data-testid="text-chain-id">8453</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Consensus</span>
                <span className="text-sm">Optimistic Rollup</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Block Time</span>
                <span className="text-sm font-mono">~2s</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Native Token</span>
                <span className="text-sm font-mono">ETH</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Daily TXs</span>
                <span className="text-sm font-mono">~14M</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Active Addresses</span>
                <span className="text-sm font-mono">~1M</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <a
                href="/chat"
                className="flex items-center gap-3 p-3 rounded-md hover-elevate cursor-pointer"
                data-testid="link-ask-agent"
              >
                <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Ask DeFi Agent</p>
                  <p className="text-xs text-muted-foreground">Get AI-powered insights</p>
                </div>
              </a>
              <a
                href="/protocols"
                className="flex items-center gap-3 p-3 rounded-md hover-elevate cursor-pointer"
                data-testid="link-explore-protocols"
              >
                <div className="w-8 h-8 rounded-md bg-chart-2/10 flex items-center justify-center">
                  <Layers className="w-4 h-4 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm font-medium">Explore Protocols</p>
                  <p className="text-xs text-muted-foreground">Browse Base DeFi ecosystem</p>
                </div>
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
