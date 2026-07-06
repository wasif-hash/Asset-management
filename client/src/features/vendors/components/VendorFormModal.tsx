import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormModal } from '@/components/shared/FormModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Vendor } from '@/types/vendor.types';
import { useCreateVendor, useUpdateVendor } from '../hooks/useVendors';

const vendorSchema = z.object({
  name: z.string().min(2, 'Minimum 2 characters'),
  contactPerson: z.string().optional(),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
});
type VendorFormValues = z.infer<typeof vendorSchema>;

interface VendorFormModalProps {
  open: boolean;
  onClose: () => void;
  vendor?: Vendor | null;
}

export function VendorFormModal({ open, onClose, vendor }: VendorFormModalProps) {
  const isEdit = !!vendor;
  const createVendor = useCreateVendor();
  const updateVendor = useUpdateVendor();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VendorFormValues>({
    resolver: zodResolver(vendorSchema),
    values: {
      name: vendor?.name ?? '',
      contactPerson: vendor?.contactPerson ?? '',
      email: vendor?.email ?? '',
      phone: vendor?.phone ?? '',
      address: vendor?.address ?? '',
    },
  });

  const isPending = createVendor.isPending || updateVendor.isPending;

  const onSubmit = async (values: VendorFormValues) => {
    if (isEdit) {
      await updateVendor.mutateAsync({ id: vendor!._id, payload: values });
    } else {
      await createVendor.mutateAsync(values);
    }
    onClose();
  };

  return (
    <FormModal open={open} onClose={onClose} title={isEdit ? 'Edit vendor' : 'Create vendor'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register('name')} />
          {errors.name && <p className="text-xs text-[var(--destructive)]">{errors.name.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="contactPerson">Contact person</Label>
          <Input id="contactPerson" {...register('contactPerson')} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...register('email')} />
          {errors.email && <p className="text-xs text-[var(--destructive)]">{errors.email.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...register('phone')} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="address">Address</Label>
          <Input id="address" {...register('address')} />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
