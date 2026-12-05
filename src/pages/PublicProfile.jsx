import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import { LoadingState, ErrorState } from "../components/PageStates";
import { getUserByUsername, toggleFollow } from "../api/users";

export default function PublicProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("loading");
  const [following, setFollowing] = useState(false);

  const load = () => {
    setStatus("loading");
    getUserByUsername(username)
      .then(({ data }) => {
        const p = data.user || data;
        setProfile(p);
        setFollowing(Boolean(p.followedByMe || p.isFollowing));
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const handleFollow = async () => {
    if (!profile) return;
    setFollowing((v) => !v);
    try {
      await toggleFollow(profile.id);
    } catch {
      setFollowing((v) => !v);
    }
  };

  const initials = (profile?.fullName || profile?.username || "U")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <AppLayout eyebrow="Writer" title={status === "ready" ? profile.username : "Profile"}>
      {status === "loading" && <LoadingState />}
      {status === "error" && (
        <ErrorState message="This user couldn't be found." onRetry={load} />
      )}
      {status === "ready" && profile && (
        <div className="max-w-xl">
          <div className="flex items-center gap-4 mb-6">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt=""
                className="w-16 h-16 rounded-full object-cover border border-rule"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-ribbon text-paper font-display text-xl flex items-center justify-center">
                {initials}
              </div>
            )}
            <div>
              <p className="font-display text-lg text-ink">
                {profile.fullName || profile.username}
              </p>
              <p className="font-sans text-sm text-inkSoft">@{profile.username}</p>
            </div>
            <button
              onClick={handleFollow}
              className={`ml-auto font-sans text-sm px-5 py-2 rounded-sm border transition-colors ${
                following
                  ? "bg-ribbon text-paper border-ribbon"
                  : "border-rule text-inkSoft hover:border-ribbon"
              }`}
            >
              {following ? "Following" : "Follow"}
            </button>
          </div>

          {profile.bio && (
            <p className="font-body text-[15px] text-inkSoft leading-relaxed mb-8">
              {profile.bio}
            </p>
          )}

          <div className="border-t border-rule pt-6">
            <h2 className="font-display text-lg text-ink mb-4">Posts</h2>
            {(profile.blogs || []).length === 0 && (
              <p className="font-body text-sm text-inkSoft/60">
                No published posts yet.
              </p>
            )}
            <div className="space-y-3">
              {(profile.blogs || []).map((blog) => (
                <Link
                  key={blog.id || blog.slug}
                  to={`/blogs/${blog.slug || blog.id}`}
                  className="block border-b border-rule py-3 hover:text-ribbon transition-colors"
                >
                  <h3 className="font-display text-base text-ink">{blog.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
