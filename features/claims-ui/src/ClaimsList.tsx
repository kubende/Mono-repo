import { Link } from 'react-router-dom';
import {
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
import { claims } from '@ginja/api-clients';

const statusVariant = (s: string) => {
  switch (s) {
    case 'approved':
    case 'paid':
      return 'default';
    case 'in_review':
    case 'submitted':
      return 'secondary';
    case 'rejected':
      return 'destructive';
    default:
      return 'outline';
  }
};

const formatKes = (n: number) =>
  new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 })
    .format(n);

type ClaimStatus = 'submitted' | 'in_review' | 'approved' | 'rejected' | 'paid';

const TITLES: Record<ClaimStatus | 'all', { title: string; description: string }> = {
  all: { title: 'Claims', description: 'Inbound claims across all states.' },
  submitted: { title: 'Submitted', description: 'Awaiting first review.' },
  in_review: { title: 'In review', description: 'Adjudication in progress.' },
  approved: { title: 'Approved', description: 'Cleared for payment.' },
  rejected: { title: 'Rejected', description: 'Declined claims.' },
  paid: { title: 'Paid', description: 'Settled and disbursed.' },
};

interface ClaimsListProps {
  statusFilter?: ClaimStatus;
}

export function ClaimsList({ statusFilter }: ClaimsListProps = {}) {
  const { data, isLoading, error } = claims.useClaims();
  const heading = TITLES[statusFilter ?? 'all'];
  const items = data?.items.filter((c) => !statusFilter || c.status === statusFilter) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{heading.title}</h1>
        <p className="text-sm text-muted-foreground">{heading.description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{statusFilter ? heading.title : 'Open claims'}</CardTitle>
          <CardDescription>
            {isLoading ? 'Loading…' : `${items.length} claims`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && <p className="text-sm text-destructive">Failed to load claims.</p>}
          {data && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Claim</TableHead>
                  <TableHead>Member</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <Link
                        to={`/claims/${c.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {c.id}
                      </Link>
                    </TableCell>
                    <TableCell>{c.member}</TableCell>
                    <TableCell className="text-muted-foreground">{c.provider}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatKes(c.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(c.status)}>{c.status}</Badge>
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
