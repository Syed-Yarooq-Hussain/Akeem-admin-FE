import { useQuery } from "@tanstack/react-query";
import {
  useContacts,
  useWebsites,
  useUpdateContactStatus,
} from "../hooks/useData";
import { useFilters } from "../hooks/useFilters";
import { Filters } from "../components/Filters";
import {
  QueryState,
  Status,
  Pagination,
  NoResults,
} from "../components/DataUI";
import {
  Card,
  PageHeader,
  Table,
  Th,
  Td,
  Button,
  Modal,
  Select,
} from "../components/ui";
import { useToast } from "../components/Toast";
import { formatDate, getErrorMessage } from "../utils/format";
import { resources } from "../services/resources";
import type { ContactStatus } from "../types";
export function Contacts() {
  const f = useFilters();
  const list = useContacts(f.params);
  const sites = useWebsites();
  const update = useUpdateContactStatus();
  const toast = useToast();
  const id = f.url.get("detail");
  const detail = useQuery({
    queryKey: ["contacts", "detail", id],
    queryFn: () => resources.contacts.detail(id!),
    enabled: !!id,
  });
  return (
    <>
      <PageHeader
        title="Contact submissions"
        description="Turn incoming conversations into lasting connections."
      />
      <Card>
        <Filters
          filters={f}
          statuses={["New", "Read", "Resolved", "Spam"]}
          dates
        />
        <QueryState query={list}>
          {(data) => (
            <>
              {data.data.length ? (
                <Table>
                  <thead>
                    <tr>
                      {[
                        "Contact",
                        "Phone",
                        "Subject",
                        "Website",
                        "Submitted",
                        "Status",
                        "",
                      ].map((x) => (
                        <Th key={x}>{x}</Th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map((row) => (
                      <tr key={row.id}>
                        <Td>
                          <p className="font-medium">{row.name}</p>
                          <p className="text-muted">{row.email}</p>
                        </Td>
                        <Td>{row.phone || "—"}</Td>
                        <Td>
                          <p className="max-w-52 truncate">{row.subject}</p>
                        </Td>
                        <Td>
                          {sites.data?.find((s) => s.id === row.websiteId)
                            ?.name || row.websiteId}
                        </Td>
                        <Td>{formatDate(row.createdAt)}</Td>
                        <Td>
                          <Status value={row.status} />
                        </Td>
                        <Td>
                          <Button
                            variant="ghost"
                            onClick={() =>
                              f.setUrl((p) => {
                                p.set("detail", row.id);
                                return p;
                              })
                            }
                          >
                            View details
                          </Button>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <NoResults />
              )}
              <Pagination
                page={f.page}
                total={data.total}
                onChange={f.setPage}
              />
            </>
          )}
        </QueryState>
      </Card>
      <Modal
        open={!!id}
        onClose={() =>
          f.setUrl((p) => {
            p.delete("detail");
            return p;
          })
        }
        title="Contact details"
      >
        <QueryState query={detail}>
          {(row) => (
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-semibold">{row.name}</h3>
                <p className="break-all text-muted">{row.email}</p>
                <p>{row.phone}</p>
                <p className="mt-1 text-sm text-muted">
                  {formatDate(row.createdAt)}
                </p>
              </div>
              <div>
                <h4 className="font-semibold">{row.subject}</h4>
                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">
                  {row.message}
                </p>
              </div>
              <label className="grid gap-2 text-sm">
                Status
                <Select
                  disabled={update.isPending}
                  value={row.status}
                  onChange={async (e) => {
                    try {
                      await update.mutateAsync({
                        id: row.id,
                        status: e.target.value as ContactStatus,
                      });
                      toast("Contact status updated");
                    } catch (e) {
                      toast(getErrorMessage(e), "error");
                    }
                  }}
                >
                  {["New", "Read", "Resolved", "Spam"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              </label>
            </div>
          )}
        </QueryState>
      </Modal>
    </>
  );
}
