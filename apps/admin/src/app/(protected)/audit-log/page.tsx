import { listAuditLogs } from "@zimphones/firebase-admin";
import {
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@zimphones/ui";
import { toDate } from "@zimphones/utils";
import { PageHeader } from "@/components/page-header";
export default async function Page() {
  const logs = await listAuditLogs();
  return (
    <>
      <PageHeader
        title="Audit log"
        description="Significant administrator actions. Passwords and authentication tokens are never recorded here."
      />
      <Card>
        <CardContent className="p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Administrator</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>Before</TableHead>
                <TableHead>After</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>{formatDate(log.timestamp)}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {log.administratorId}
                  </TableCell>
                  <TableCell className="font-semibold">{log.action}</TableCell>
                  <TableCell>
                    {log.resourceType}
                    <br />
                    <span className="font-mono text-xs text-neutral-500">
                      {log.resourceId}
                    </span>
                  </TableCell>
                  <TableCell>
                    <code className="text-xs">
                      {JSON.stringify(log.beforeSummary)}
                    </code>
                  </TableCell>
                  <TableCell>
                    <code className="text-xs">
                      {JSON.stringify(log.afterSummary)}
                    </code>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!logs.length && (
            <p className="p-8 text-center text-sm text-neutral-600">
              No audit entries yet.
            </p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
function formatDate(value: unknown) {
  const date = toDate(value);
  return date
    ? new Intl.DateTimeFormat("en-ZW", {
        dateStyle: "medium",
        timeStyle: "medium",
      }).format(date)
    : "—";
}
