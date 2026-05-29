export default function MessagesPage() {
  return (
    <div className="container space-y-4 py-6">
      <h1 className="text-xl font-bold">Messages</h1>
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">
          No conversations yet. Messages will appear here when you start
          working with clients or freelancers.
        </p>
      </div>
    </div>
  );
}
