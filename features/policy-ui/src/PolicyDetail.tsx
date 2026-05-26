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
import { policy } from '@ginja/api-clients';
import { ArrowLeft } from 'lucide-react';

const statusVariant = (s: string) =>
  s === 'active' ? 'default' : s === 'renewal' ? 'secondary' : 'destructive';

export function PolicyDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading, error } = policy.usePolicy(id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/policies">
            <ArrowLeft className="h-4 w-4" /> Back to policies
          </Link>
        </Button>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">Failed to load policy.</p>}

      {data && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{data.id}</CardTitle>
                <CardDescription>{data.holder}</CardDescription>
              </div>
              <Badge variant={statusVariant(data.status)}>{data.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <div className="text-muted-foreground">Scheme</div>
              <div className="font-medium">{data.scheme}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Members</div>
              <div className="font-medium tabular-nums">{data.members.toLocaleString()}</div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
