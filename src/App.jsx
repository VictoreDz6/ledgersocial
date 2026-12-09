                  <span onClick={() => like(post.id)} style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
                    <Heart size={15} fill={post._liked ? T.rose : "none"} color={post._liked ? T.rose : T.muted} /> {post.likes}
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 5 }}><MessageSquare size={15} /> {post.comments}</span>
                  <span onClick={() => repost(post.id)} style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer", color: post._reposted ? T.teal : T.muted }}><Repeat2 size={15} /> {post.reposts}</span>
