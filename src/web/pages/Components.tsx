import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { BarChart, TrendChart } from '../components/BarChart';
import { Icon } from '../components/Icon';
import { useConfirm } from '../confirm';

/** The theme's colours, by the name of their variable in theme.css. */
const COLOURS = [
  'background',
  'card',
  'popover',
  'muted',
  'secondary',
  'accent',
  'border',
  'input',
  'ring',
  'muted-foreground',
  'foreground',
  'primary',
  'brand',
  'warning',
  'destructive',
];

/** One part of the showcase: its name, when to use it, and the part itself. */
function Part({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <>
      <h2>{title}</h2>
      <p className="muted">{note}</p>
      {children}
    </>
  );
}

/**
 * Every part of the design system on one page, as a reference while building:
 * the theme's colours, the vendored components (components/ui) and the classes
 * of styles.css. Keep it, or delete the page and its tab once you know them.
 */
export function Components() {
  const confirm = useConfirm();
  const [compact, setCompact] = useState(false);

  async function askFirst() {
    const confirmed = await confirm({
      title: 'Delete this record?',
      description: 'It is removed for good. This cannot be undone.',
      action: 'Delete',
    });
    toast(confirmed ? 'Deleted' : 'Kept');
  }

  return (
    <section className="showcase sections">
      <h1>Components</h1>

      <Part
        title="Colours"
        note="Every colour is a variable of theme.css, in light and in dark. The brand colour is for the mark, the current tab and highlights only."
      >
        <ul className="swatches">
          {COLOURS.map((name) => (
            <li key={name}>
              <span className="swatch" style={{ background: `var(--${name})` }} />
              <code>--{name}</code>
            </li>
          ))}
        </ul>
      </Part>

      <Part
        title="Text"
        note="One typeface, the system's. Links take the text's colour and are underlined in running text."
      >
        <div className="surface showcase-box markdown">
          <h1>A page title</h1>
          <h2>A section</h2>
          <h3>A smaller heading</h3>
          <p>
            Running text with <a href="#text">a link</a>, <strong>strong words</strong>,{' '}
            <code>code</code>, a key <kbd>/</kbd> and <mark>a highlight</mark>.
          </p>
          <p className="lead">A lead: one muted line under a title.</p>
          <p className="meta-line">
            <span>example.com</span>
            <span>added 3 days ago</span>
            <span className="state state-pending">Pending</span>
          </p>
          <blockquote>A quotation, set apart by a hairline.</blockquote>
          <ul>
            <li>A list keeps its bullets inside .markdown</li>
            <li>
              A count beside a name <span className="counter">12</span>
            </li>
          </ul>
        </div>
      </Part>

      <Part
        title="Buttons"
        note="One default (dark) button per screen for its main action; outline and ghost for the rest."
      >
        <div className="actions">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="actions items-center">
          <Button size="lg">Large</Button>
          <Button>Default</Button>
          <Button size="sm">Small</Button>
          <Button size="xs">Tiny</Button>
          <Button size="icon" variant="outline" aria-label="Refresh" title="Refresh">
            <Icon name="refresh" />
          </Button>
          <Button variant="outline">
            <Icon name="upload" />
            With an icon
          </Button>
          <Button disabled>
            <Spinner />
            Working…
          </Button>
        </div>
      </Part>

      <Part title="Badges" note="Small labels: a state, a tag, a count.">
        <div className="actions items-center">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
        </div>
      </Part>

      <Part
        title="Form controls"
        note="A label over each field (.stacked-form), or a field and its button on one line (.inline-form)."
      >
        <form className="stacked-form" onSubmit={(e) => e.preventDefault()}>
          <Label htmlFor="sample-name">Name</Label>
          <Input id="sample-name" placeholder="Ada Lovelace" />
          <Label htmlFor="sample-email">Email</Label>
          <Input id="sample-email" type="email" aria-invalid defaultValue="not-an-address" />
          <span className="form-caption notice">Enter an email address.</span>
          <Label htmlFor="sample-role">Role</Label>
          <NativeSelect id="sample-role" defaultValue="editor">
            <NativeSelectOption value="viewer">Viewer</NativeSelectOption>
            <NativeSelectOption value="editor">Editor</NativeSelectOption>
            <NativeSelectOption value="owner">Owner</NativeSelectOption>
          </NativeSelect>
          <Label htmlFor="sample-note">Note</Label>
          <Textarea id="sample-note" placeholder="Anything else" />
          <Button type="submit">Save</Button>
        </form>
        <form className="inline-form" onSubmit={(e) => e.preventDefault()}>
          <Input aria-label="Invite by email" type="email" placeholder="name@example.com" />
          <Button type="submit" variant="outline">
            Invite
          </Button>
        </form>
        <label className="search">
          <Icon name="search" />
          <span className="visually-hidden">Search</span>
          <input type="search" placeholder="Search" />
          <kbd>/</kbd>
        </label>
      </Part>

      <Part
        title="Alerts"
        note="What the page has to say in place: a notice, or something that went wrong."
      >
        <div className="grid gap-3">
          <Alert>
            <Icon name="info" />
            <AlertTitle>Heads up</AlertTitle>
            <AlertDescription>Exports are ready about a minute after you ask.</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <Icon name="alert" />
            <AlertTitle>The export failed</AlertTitle>
            <AlertDescription>Try again in a few minutes.</AlertDescription>
          </Alert>
        </div>
      </Part>

      <Part
        title="Surfaces"
        note="A surface lifts off the page: a hairline border and one faint shadow. Use .surface on any box, or the Card component for a titled one."
      >
        <div className="chart-grid">
          <Card>
            <CardHeader>
              <CardTitle>A card</CardTitle>
              <CardDescription>With a title, a description and a footer.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="m-0">Its content sits between the two.</p>
            </CardContent>
            <CardFooter className="gap-2">
              <Button size="sm">Accept</Button>
              <Button size="sm" variant="ghost">
                Later
              </Button>
            </CardFooter>
          </Card>
          <div className="surface showcase-box">
            <p>
              A plain <code>.surface</code>.
            </p>
            <dl className="facts">
              <dt>Created</dt>
              <dd>12 November 2026</dd>
              <dt>Owner</dt>
              <dd>Ada Lovelace</dd>
              <dt>State</dt>
              <dd>Active</dd>
            </dl>
          </div>
        </div>
      </Part>

      <Part
        title="Menus, dialogs and toasts"
        note="A menu closes on every choice, so what the choice did is said in a toast. What cannot be undone is asked about first, with useConfirm."
      >
        <div className="actions">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Icon name="more" />
                Open a menu
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Record</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => toast('Refreshed')}>
                <Icon name="refresh" />
                Refresh
              </DropdownMenuItem>
              <DropdownMenuCheckboxItem checked={compact} onCheckedChange={setCompact}>
                Compact rows
              </DropdownMenuCheckboxItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onSelect={() => toast('Moved to Inbox')}>
                    Inbox
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => toast('Moved to Later')}>
                    Later
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={askFirst}>
                <Icon name="trash" />
                Delete…
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" onClick={askFirst}>
            Ask to confirm
          </Button>
          <Button variant="outline" onClick={() => toast.success('Saved')}>
            A toast
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast('Record deleted', {
                action: { label: 'Undo', onClick: () => toast('Restored') },
              })
            }
          >
            A toast with Undo
          </Button>
          <Button variant="outline" onClick={() => toast.error('That did not work')}>
            An error
          </Button>
        </div>
      </Part>

      <Part
        title="Lists and tables"
        note="Rows of one bordered box (.list-box), a table of data (.data-table), and what stands in when there is nothing yet (.blankslate)."
      >
        <ul className="list-box">
          {['Quarterly report', 'Onboarding checklist', 'Release notes'].map((name, i) => (
            <li key={name} className="list-row flex items-center justify-between gap-4">
              <div>
                <div className="font-medium">{name}</div>
                <p className="meta-line m-0">
                  <span>edited {i + 2} days ago</span>
                  <span>{4 - i} people</span>
                </p>
              </div>
              <Button size="sm" variant="ghost">
                Open
              </Button>
            </li>
          ))}
        </ul>
        <div className="surface overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Plan</th>
                <th scope="col">Region</th>
                <th scope="col" className="number">
                  Seats
                </th>
                <th scope="col" className="number">
                  Per month
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Starter', 'Europe', '5', '€0'],
                ['Team', 'Europe', '25', '€120'],
                ['Company', 'United States', '250', '€900'],
              ].map(([plan, region, seats, price]) => (
                <tr key={plan}>
                  <td className="font-medium">{plan}</td>
                  <td>{region}</td>
                  <td className="number">{seats}</td>
                  <td className="number">{price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="blankslate empty mt-4">
          <Icon name="list" size={24} />
          <h3 className="m-0">No records yet</h3>
          <p className="lead">The first one you add shows up here.</p>
          <Button variant="outline" size="sm">
            Add a record
          </Button>
        </div>
      </Part>

      <Part
        title="Files"
        note="Where a file is dropped or chosen (.dropzone; add .is-dragging while one is over it)."
      >
        <div className="dropzone">
          <Icon name="upload" size={24} />
          <p>Drop a file here</p>
          <p className="muted text-xs">or</p>
          <Button variant="outline" size="sm">
            Choose a file
          </Button>
        </div>
      </Part>

      <Part
        title="Charts"
        note="Inline SVG in the theme's colours, each with a table of the same numbers for screen readers."
      >
        <div className="chart-grid">
          <BarChart
            title="Requests per day"
            bars={[12, 18, 9, 22, 30, 26, 14, 8, 19, 24].map((count, i) => ({
              label: `Day ${i + 1}`,
              count,
            }))}
            caption="The last ten days."
          />
          <TrendChart
            title="Opened and closed"
            kind="lines"
            days={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
            series={[
              { name: 'Opened', values: [4, 7, 5, 9, 12, 6, 3] },
              { name: 'Closed', values: [2, 5, 6, 7, 9, 8, 4] },
            ]}
          />
        </div>
      </Part>

      <div className="danger-zone">
        <h2>The danger zone</h2>
        <p>What cannot be undone sits in a red box at the end of its page (.danger-zone).</p>
        <Button variant="destructive" onClick={askFirst}>
          Delete everything…
        </Button>
      </div>
    </section>
  );
}
