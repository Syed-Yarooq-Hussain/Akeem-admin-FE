import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Card, PageHeader, Button } from "../components/ui";
import { API_BASE_URL } from "../services/api";
export function Settings() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  return (
    <>
      <PageHeader
        title="Workspace settings"
        description="Your account and display preferences."
      />
      <div className="grid max-w-3xl gap-5">
        <Card className="p-6">
          <h2 className="font-semibold">Signed-in account</h2>
          <p className="mt-2 break-all text-muted">{user?.email}</p>
          <Button variant="secondary" className="mt-4" onClick={logout}>
            Sign out
          </Button>
        </Card>
        <Card className="flex items-center justify-between gap-4 p-6">
          <div>
            <h2 className="font-semibold">Appearance</h2>
            <p className="mt-1 text-sm text-muted">
              Choose a comfortable view for your workspace.
            </p>
          </div>
          <Button variant="secondary" onClick={toggle}>
            {dark ? "Use light mode" : "Use dark mode"}
          </Button>
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold">API connection</h2>
          <p className="mt-2 break-all text-sm text-muted">{API_BASE_URL}</p>
          <p className="mt-3 text-sm text-muted">
            Website identities, recipient emails, and access permissions are
            managed by your backend administrator.
          </p>
        </Card>
      </div>
    </>
  );
}
