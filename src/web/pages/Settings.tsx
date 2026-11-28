import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { getMe } from '../api';
import { useConfirm } from '../confirm';
import { useLoaded } from '../hooks/use-loaded';

/**
 * The sample settings page: sections under hairlines, a stacked form, and at
 * the end what cannot be undone, asked about first. Nothing here is stored.
 */
export function Settings() {
  const me = useLoaded(getMe);
  const confirm = useConfirm();
  const [workspace, setWorkspace] = useState('My workspace');

  function save(e: FormEvent) {
    e.preventDefault();
    toast.success('Saved', { description: `The workspace is now called “${workspace}”.` });
  }

  async function reset() {
    const confirmed = await confirm({
      title: 'Reset the workspace?',
      description: 'Everything in it is removed. This cannot be undone.',
      action: 'Reset',
    });
    if (confirmed) toast('The workspace was reset', { description: 'Only in this sample.' });
  }

  return (
    <section className="reading sections">
      <h1>Settings</h1>
      <h2>Account</h2>
      <p>You are signed in with your Google account. Only your name and address are kept.</p>
      <dl className="facts">
        <dt>Name</dt>
        <dd>{me.state === 'ready' ? me.data.name : '…'}</dd>
        <dt>Email</dt>
        <dd>{me.state === 'ready' ? me.data.email : '…'}</dd>
      </dl>

      <h2>Workspace</h2>
      <p>A stacked form: each label over its field, one main action under them.</p>
      <form className="stacked-form" onSubmit={save}>
        <Label htmlFor="workspace-name">Name</Label>
        <Input
          id="workspace-name"
          value={workspace}
          onChange={(e) => setWorkspace(e.target.value)}
          required
        />
        <Label htmlFor="workspace-region">Region</Label>
        <NativeSelect id="workspace-region" defaultValue="eu">
          <NativeSelectOption value="eu">Europe</NativeSelectOption>
          <NativeSelectOption value="us">United States</NativeSelectOption>
          <NativeSelectOption value="ap">Asia Pacific</NativeSelectOption>
        </NativeSelect>
        <span className="form-caption">Where new data is kept.</span>
        <Button type="submit">Save</Button>
      </form>

      <div className="danger-zone">
        <h2>Reset the workspace</h2>
        <p>Removes everything in the workspace. You are asked once before it happens.</p>
        <Button variant="destructive" onClick={reset}>
          Reset…
        </Button>
      </div>
    </section>
  );
}
