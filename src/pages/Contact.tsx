import Seo from "@/seo/Seo";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, HelpCircle, Mail, Send } from "lucide-react";
import { MarketingShell } from "@/components/marketing/ContentPage";
import { PageHero } from "@/components/marketing/PageHero";
import { Reveal } from "@/components/landing/motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const Contact = () => {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    setLoading(true);
    // Simulate sending
    await new Promise((r) => setTimeout(r, 1200));
    toast({ title: "Message sent", description: "We'll get back to you as soon as possible." });
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setLoading(false);
  };

  return (
    <MarketingShell>
      <Seo title="Contact Superoutine – Support & Questions" description="Contact the Superoutine team for help with your account, billing, the AI Coach or feature ideas. Email support@superoutine.pro or send us a message here." path="/contact" crumbs={[{ name: "Contact Superoutine", path: "/contact" }]} />
      <PageHero
        crumbs={[{ name: "Contact", path: "/contact" }]}
        title="Contact and support"
        intro="Have a question, feedback, or need help? Reach out and we'll get back to you as soon as possible."
        scene="contact"
      />

      <div className="mx-auto mt-16 grid max-w-6xl gap-6 sm:mt-24 md:grid-cols-3">
        <div className="space-y-4 md:col-span-1">
          {[
            { icon: Mail, tone: "bg-primary/10 text-primary", title: "Email", body: <>support@superoutine.pro</> },
            { icon: HelpCircle, tone: "bg-chart-purple/15 text-chart-purple", title: "FAQ", body: <>Most answers are in the <Link to="/faq" className="text-primary hover:underline">FAQ</Link>.</> },
            { icon: Clock, tone: "bg-chart-blue/15 text-chart-blue", title: "Response time", body: <>We usually reply within 24 hours.</> },
          ].map(({ icon: Icon, tone, title, body }, i) => (
            <Reveal key={title} index={i} className="group rounded-[24px] border border-border bg-card p-6">
              <div className={`mb-3 grid h-10 w-10 place-items-center rounded-xl transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${tone}`}><Icon className="h-5 w-5" /></div>
              <h2 className="font-display font-medium">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={150} className="md:col-span-2">
          <div className="rounded-[28px] border border-border bg-card p-6 sm:p-8">
            <h2 className="mb-6 font-display text-xl font-medium">Send a message</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject <span className="font-normal text-muted-foreground">(optional)</span></Label>
                <Input id="subject" placeholder="What's this about?" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" placeholder="Tell us what's on your mind" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />
              </div>
              <Button type="submit" size="lg" className="btn-shine group w-full gap-2 rounded-full" disabled={loading}>
                <Send className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                {loading ? "Sending" : "Send message"}
              </Button>
            </form>
          </div>
        </Reveal>
      </div>
    </MarketingShell>
  );
};

export default Contact;
