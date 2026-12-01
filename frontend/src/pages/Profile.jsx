import useAuth from "../hooks/useAuth";

export default function Profile() {
  const { user } = useAuth();
  const joined = new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(
    new Date(user.date_joined)
  );

  return (
    <section>
      <h1>Profile</h1>
      <div className="card profile-card">
        <dl className="info-list">
          <dt>Name</dt>
          <dd>{user.first_name || "Not set"}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Member since</dt>
          <dd>{joined}</dd>
        </dl>
      </div>
    </section>
  );
}