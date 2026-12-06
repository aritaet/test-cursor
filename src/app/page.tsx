import { TextInputField, TextTextareaField } from "@/components/molecules/form-field"
import { PageShell } from "@/components/templates/page-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { getRTLIcon } from "@/lib/rtl"

const StartChevronIcon = getRTLIcon("chevron", "start")

export default function Home() {
  return (
    <PageShell>
      <div className="flex flex-col gap-8">
        <section className="flex flex-col gap-3">
          <Badge variant="secondary" className="w-fit">
            پایه آماده
          </Badge>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            سیستم کامپوننت فارسی‌محور
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            این استارتر با shadcn/ui و پشتیبانی رسمی RTL، Storybook و معماری
            Atomic Design آماده شده تا برای هر پروژه جدید از صفر شروع نکنید.
            متن ترکیبی: Next.js + Tailwind + فارسی.
          </p>
        </section>

        <Separator />

        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>فرم نمونه</CardTitle>
              <CardDescription>
                فیلدها، اعتبارسنجی و کنترل‌های پایه
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <TextInputField
                id="full-name"
                label="نام و نام خانوادگی"
                placeholder="مثلاً آریان رضایی"
                description="نام کامل به فارسی"
              />
              <TextInputField
                id="email"
                label="ایمیل"
                type="email"
                placeholder="name@example.com"
                error="فرمت ایمیل معتبر نیست"
                defaultValue="invalid@"
              />
              <TextTextareaField
                id="notes"
                label="توضیحات"
                placeholder="یادداشت خود را بنویسید..."
              />
              <div className="flex items-center gap-2">
                <Checkbox id="terms" defaultChecked />
                <Label htmlFor="terms">شرایط استفاده را می‌پذیرم</Label>
              </div>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="notifications">اعلان‌ها</Label>
                <Switch id="notifications" defaultChecked />
              </div>
              <div className="flex flex-col gap-2">
                <Label>دسته‌بندی</Label>
                <Select defaultValue="design">
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="انتخاب کنید" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="design">طراحی</SelectItem>
                    <SelectItem value="dev">توسعه</SelectItem>
                    <SelectItem value="ops">عملیات</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter className="gap-2">
              <Button disabled>در حال ارسال...</Button>
              <Button variant="outline">انصراف</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>تعامل‌ها و پورتال‌ها</CardTitle>
              <CardDescription>
                دیالوگ، منو، تولتیپ و آیکون‌های جهتی
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <Dialog>
                  <DialogTrigger render={<Button />}>باز کردن دیالوگ</DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>تأیید عملیات</DialogTitle>
                      <DialogDescription>
                        این دیالوگ با `dir` از DirectionProvider رندر می‌شود.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline">انصراف</Button>
                      <Button>تأیید</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="outline" />}>
                    منوی کشویی
                    <StartChevronIcon className="rtl:rotate-180" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="min-w-40">
                    <DropdownMenuLabel>عملیات</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>ویرایش</DropdownMenuItem>
                    <DropdownMenuItem>اشتراک‌گذاری</DropdownMenuItem>
                    <DropdownMenuItem variant="destructive">
                      حذف
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Tooltip>
                  <TooltipTrigger render={<Button variant="secondary" />}>
                    راهنما
                  </TooltipTrigger>
                  <TooltipContent>پشتیبانی از متن فارسی در Tooltip</TooltipContent>
                </Tooltip>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">حالت بارگذاری</p>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </PageShell>
  )
}
