import { Link, useParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@ginja/design-system';
import { claims } from '@ginja/api-clients';
import { ArrowLeft } from 'lucide-react';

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

export function ClaimDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading, error } = claims.useClaim(id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/claims">
            <ArrowLeft className="h-4 w-4" /> Back to claims
          </Link>
        </Button>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">Failed to load claim.</p>}

      {data && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{data.id}</CardTitle>
                <CardDescription>
                  Policy{' '}
                  <Link to={`/policies/${data.policyId}`} className="text-primary hover:underline">
                    {data.policyId}
                  </Link>
                </CardDescription>
              </div>
              <Badge variant={statusVariant(data.status)}>{data.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <div className="text-muted-foreground">Member</div>
              <div className="font-medium">{data.member}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Provider</div>
              <div className="font-medium">{data.provider}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Amount</div>
              <div className="font-medium tabular-nums">{formatKes(data.amount)}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Submitted</div>
              <div className="font-medium">{new Date(data.submittedAt).toLocaleString()}</div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
