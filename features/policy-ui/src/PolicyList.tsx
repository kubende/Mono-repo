import { Link } from 'react-router-dom';
import {
  Button,
  Badge,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@ginja/design-system';
import { policy } from '@ginja/api-clients';
import { Plus } from 'lucide-react';

const statusVariant = (s: string) =>
  s === 'active' ? 'default' : s === 'renewal' ? 'secondary' : 'destructive';

type PolicyStatus = 'active' | 'renewal' | 'lapsed';

const TITLES: Record<PolicyStatus | 'all', { title: string; description: string }> = {
  all: { title: 'Policies', description: 'Group schemes and individual covers under management.' },
  active: { title: 'Active policies', description: 'In force and paid up.' },
  renewal: { title: 'Renewals due', description: 'Policies coming up for renewal.' },
  lapsed: { title: 'Lapsed policies', description: 'Cover that has fallen out of force.' },
};

interface PolicyListProps {
  statusFilter?: PolicyStatus;
}

export function PolicyList({ statusFilter }: PolicyListProps = {}) {
  const { data, isLoading, error } = policy.usePolicies();
  const heading = TITLES[statusFilter ?? 'all'];
  const items = data?.items.filter((p) => !statusFilter || p.status === statusFilter) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{heading.title}</h1>
          <p className="text-sm text-muted-foreground">{heading.description}</p>
        </div>
        <Button>
          <Plus className="h-4 w-4" /> New policy
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{statusFilter ? heading.title : 'Active book'}</CardTitle>
          <CardDescription>
            {isLoading ? 'Loading…' : `${items.length} policies`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && <p className="text-sm text-destructive">Failed to load policies.</p>}
          {data && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Policy</TableHead>
                  <TableHead>Holder</TableHead>
                  <TableHead>Scheme</TableHead>
                  <TableHead className="text-right">Members</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Link
                        to={`/policies/${p.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {p.id}
                      </Link>
                    </TableCell>
                    <TableCell>{p.holder}</TableCell>
                    <TableCell className="text-muted-foreground">{p.scheme}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {p.members.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(p.status)}>{p.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
