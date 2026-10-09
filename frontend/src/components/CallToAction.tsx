import type { ReactNode } from 'react';

function CallToAction({ children }: { children: ReactNode }) {
  return (
    <section className="border-t border-gray-light pt-8">
      <h2 className="font-bold text-2xl">Call to Action</h2>
      <p className="text-lg mt-2">Take action!</p>
      <p className="text-lg mt-2">{children}</p>

      {/* TODO: wire up real action link (SF: embed Action Network form) */}
      <a
        href="#"
        className="mt-4 inline-block cursor-pointer rounded-lg bg-orange px-8 py-3 font-semibold text-white no-underline! transition-colors hover:bg-orange-light hover:text-black"
      >
        Sign the petition
      </a>
    </section>
  );
}

export default CallToAction;
