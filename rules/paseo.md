# Paseo

- Before accessing another project or working across repositories, resolve each target through Paseo and pin workspaceId and directory.
  Names and active workspaces alone are insufficient. Discover read-only or ask if placement remains unclear.
- Use Paseo interfaces for isolation. Never create a workspace to avoid resolving ambiguity.
- Stay in the current workspace unless isolation or another resolved target requires otherwise. New projects and unrelated repos need authorization.
- Use host temporary storage or worktree scratch and available ports. Stop only processes you started.
- Delegate only through Paseo. Discover capabilities, launch asynchronously, track IDs, request completion notifications and enforce deadlines.
- Rotate using reported context. The predecessor stops editing permanently when the successor launches.
  Before writing, the successor must confirm through Paseo that the predecessor is idle.
- For web UI verification, use Paseo's injected browser tools and shared profile to exercise the affected flow and report measurements.
  Never start a separate browser. If no host is connected, report the browser check as unverified, not an app failure.
