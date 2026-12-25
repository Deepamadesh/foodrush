import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Heart, MapPin, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFoodRush } from "@/context/foodrush-store";

export const Route = createFileRoute("/community")({
  component: CommunityPage,
});

function CommunityPage() {
  const { state, currentUser, toggleCommunityLike, addCommunityPost } = useFoodRush();
  const [showForm, setShowForm] = useState(false);
  const [dishName, setDishName] = useState("");
  const [restaurantName, setRestaurantName] = useState(state.restaurants[0]?.name ?? "");
  const [caption, setCaption] = useState("");
  const [rating, setRating] = useState(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishName.trim() || !caption.trim()) return;
    addCommunityPost({
      authorName: currentUser?.name ?? "Foodie Guest",
      authorCity: state.activeCity,
      restaurantName,
      dishName,
      rating,
      caption,
      image: state.menuItems.find((m) => m.name.toLowerCase().includes(dishName.toLowerCase()))?.image ?? state.restaurants[0]!.bannerImage,
      tags: ["FoodRushCommunity", state.activeCity],
    });
    setDishName("");
    setCaption("");
    setShowForm(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">FoodRush Community</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Discover What Foodies Love</h1>
          <p className="text-sm text-muted-foreground mt-1">Real-style reviews, snapshots, and recommendations from local diners.</p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)} className="gap-1.5 rounded-full">
          <Plus className="size-4" /> Share a Dish
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-3">
          <h2 className="text-base font-bold">Post Your Food Moment</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input value={dishName} onChange={(e) => setDishName(e.target.value)} placeholder="Dish name" required />
            <select
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
              className="rounded-xl border border-input bg-background px-3 py-2 text-sm"
            >
              {state.restaurants.slice(0, 10).map((r) => (
                <option key={r.id} value={r.name}>{r.name}</option>
              ))}
            </select>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded-xl border border-input bg-background px-3 py-2 text-sm"
            >
              <option value={5}>5 Stars</option>
              <option value={4}>4 Stars</option>
              <option value={3}>3 Stars</option>
            </select>
          </div>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="What made this dish special?"
            rows={2}
            className="w-full rounded-xl border border-input bg-background p-3 text-sm"
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit">Publish Post</Button>
          </div>
        </form>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {state.communityPosts.map((post) => (
          <article key={post.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <img src={post.image} alt={post.dishName} className="h-56 w-full object-cover" />
            <div className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold">{post.dishName}</h3>
                  <p className="text-xs text-primary font-semibold">{post.restaurantName}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                  <Star className="size-3 fill-amber-400 text-amber-400" /> {post.rating}
                </span>
              </div>
              <p className="text-sm text-foreground/85 leading-relaxed">{post.caption}</p>
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((t) => (
                  <span key={t} className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">#{t}</span>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">{post.authorName}</span>
                  <span className="flex items-center gap-0.5"><MapPin className="size-3" /> {post.authorCity}</span>
                  <span>· {post.createdAt}</span>
                </div>
                <button
                  onClick={() => toggleCommunityLike(post.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold transition-colors ${
                    post.isLiked ? "bg-red-50 text-red-600" : "bg-muted text-foreground/70 hover:text-red-500"
                  }`}
                >
                  <Heart className={`size-3.5 ${post.isLiked ? "fill-red-500" : ""}`} />
                  {post.likes}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
